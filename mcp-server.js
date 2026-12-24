"use strict";

const crypto = require("crypto");

const VERSION = "2025-03-26";
const TOOLS = [
  {
    name: "noir_list_targets",
    description: "Read the user's NØIR learning targets. This tool cannot change data.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "noir_list_vault",
    description: "Read the user's NØIR knowledge vault. This tool cannot change data.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "noir_list_projects",
    description: "Read the user's NØIR projects. This tool cannot change data.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
];

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, Mcp-Session-Id");
  if (typeof res.status === "function") return res.status(status).json(body);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(body === null ? "" : JSON.stringify(body));
}

function isAuthorized(req, expected) {
  const provided = /^Bearer (.+)$/i.exec(req.headers?.authorization || "")?.[1] || "";
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function rpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function asText(value) {
  return { content: [{ type: "text", text: JSON.stringify(value) }] };
}

function createMcpHandler(loadState) {
  return async function handleMcp(req, res) {
    if (req.method === "OPTIONS") return send(res, 204, null);
    if (req.method !== "POST") return send(res, 405, { error: "Use POST for MCP requests." });

    const token = process.env.NOIR_MCP_TOKEN || "";
    if (token.length < 32) return send(res, 503, { error: "Outgoing MCP is not configured." });
    if (!isAuthorized(req, token)) return send(res, 401, { error: "Unauthorized." });

    let message = req.body;
    if (typeof message === "string") {
      try { message = JSON.parse(message); } catch (_) { message = null; }
    }
    if (!message || typeof message !== "object" || Array.isArray(message) || message.jsonrpc !== "2.0" || typeof message.method !== "string") {
      return send(res, 400, rpcError(null, -32600, "Invalid JSON-RPC request."));
    }
    if (Buffer.byteLength(JSON.stringify(message)) > 100_000) {
      return send(res, 413, rpcError(message.id, -32600, "Request is too large."));
    }
    if (message.method.startsWith("notifications/")) return send(res, 202, null);
    if (!Object.prototype.hasOwnProperty.call(message, "id")) {
      return send(res, 400, rpcError(null, -32600, "Request ID is required."));
    }

    try {
      let result;
      switch (message.method) {
        case "initialize":
          result = {
            protocolVersion: VERSION,
            capabilities: { tools: { listChanged: false }, resources: { subscribe: false, listChanged: false } },
            serverInfo: { name: "noir", version: "1.0.0" },
          };
          break;
        case "ping":
          result = {};
          break;
        case "tools/list":
          result = { tools: TOOLS };
          break;
        case "resources/list":
          result = { resources: [{ uri: "noir://overview", name: "NØIR overview", description: "A read-only summary of NØIR learning data.", mimeType: "application/json" }] };
          break;
        case "prompts/list":
          result = { prompts: [] };
          break;
        case "resources/read":
          if (message.params?.uri !== "noir://overview") {
            return send(res, 200, rpcError(message.id, -32602, "Unknown resource."));
          }
          {
            const state = await loadState();
            result = { contents: [{ uri: "noir://overview", mimeType: "application/json", text: JSON.stringify({
              targetCount: Array.isArray(state?.targets) ? state.targets.length : 0,
              projectCount: Array.isArray(state?.projects) ? state.projects.length : 0,
              vaultCount: Array.isArray(state?.vault) ? state.vault.length : 0,
            }) }] };
          }
          break;
        case "tools/call": {
          const toolName = message.params?.name;
          if (!TOOLS.some((tool) => tool.name === toolName)) {
            return send(res, 200, rpcError(message.id, -32602, "Unknown read-only tool."));
          }
          const args = message.params?.arguments || {};
          if (!args || typeof args !== "object" || Array.isArray(args) || Object.keys(args).length) {
            return send(res, 200, rpcError(message.id, -32602, "This read-only tool does not accept arguments."));
          }
          const state = await loadState();
          const collection = toolName === "noir_list_targets" ? "targets" : toolName === "noir_list_vault" ? "vault" : "projects";
          result = asText(Array.isArray(state?.[collection]) ? state[collection] : []);
          break;
        }
        default:
          return send(res, 200, rpcError(message.id, -32601, "Method not found."));
      }
      return send(res, 200, { jsonrpc: "2.0", id: message.id, result });
    } catch (_) {
      return send(res, 500, rpcError(message.id, -32603, "NØIR MCP request failed."));
    }
  };
}

module.exports = { createMcpHandler };
