"use strict";

const crypto = require("crypto");

const VERSION = "2025-03-26";
const TOOLS = [
  {
    name: "noir_list_targets",
    description: "Read the user's NØIR learning targets.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "noir_list_vault",
    description: "Read the user's NØIR knowledge vault.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "noir_list_projects",
    description: "Read the user's NØIR projects.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "noir_create_target",
    description: "Create a learning target in NØIR. Call only after the user approves the target.",
    inputSchema: { type: "object", required: ["title"], properties: { title: { type: "string", minLength: 1, maxLength: 180 }, subject: { type: "string", maxLength: 100 }, type: { type: "string", enum: ["mastery", "performance", "build", "investigation", "habit"] }, why: { type: "string", maxLength: 1000 }, domain: { type: "string", maxLength: 50 } }, additionalProperties: false },
  },
  {
    name: "noir_update_target",
    description: "Update an existing NØIR learning target. Call only after the user approves the change.",
    inputSchema: { type: "object", required: ["id"], properties: { id: { type: "string", minLength: 1 }, title: { type: "string", minLength: 1, maxLength: 180 }, subject: { type: "string", maxLength: 100 }, type: { type: "string", enum: ["mastery", "performance", "build", "investigation", "habit"] }, why: { type: "string", maxLength: 1000 }, status: { type: "string", maxLength: 50 } }, additionalProperties: false },
  },
  {
    name: "noir_delete_target",
    description: "Delete a NØIR learning target. Call only after explicit user approval.",
    inputSchema: { type: "object", required: ["id"], properties: { id: { type: "string", minLength: 1 } }, additionalProperties: false },
  },
  {
    name: "noir_create_vault_item",
    description: "Create a Knowledge Vault item in NØIR. Call only after user approval.",
    inputSchema: { type: "object", required: ["title"], properties: { title: { type: "string", minLength: 1, maxLength: 180 }, subject: { type: "string", maxLength: 100 }, type: { type: "string", maxLength: 50 }, concepts: { type: "array", items: { type: "string", maxLength: 100 }, maxItems: 30 }, summary: { type: "string", maxLength: 1000 }, body: { type: "string", maxLength: 10000 } }, additionalProperties: false },
  },
  {
    name: "noir_update_vault_item",
    description: "Update a Knowledge Vault item in NØIR. Call only after user approval.",
    inputSchema: { type: "object", required: ["id"], properties: { id: { type: "string", minLength: 1 }, title: { type: "string", minLength: 1, maxLength: 180 }, subject: { type: "string", maxLength: 100 }, type: { type: "string", maxLength: 50 }, concepts: { type: "array", items: { type: "string", maxLength: 100 }, maxItems: 30 }, summary: { type: "string", maxLength: 1000 }, body: { type: "string", maxLength: 10000 } }, additionalProperties: false },
  },
  {
    name: "noir_delete_vault_item",
    description: "Delete a Knowledge Vault item. Call only after explicit user approval.",
    inputSchema: { type: "object", required: ["id"], properties: { id: { type: "string", minLength: 1 } }, additionalProperties: false },
  },
  {
    name: "noir_create_curiosity",
    description: "Create a Curiosity entry in NØIR. Call only after user approval.",
    inputSchema: { type: "object", required: ["question"], properties: { question: { type: "string", minLength: 1, maxLength: 1000 }, subject: { type: "string", maxLength: 100 }, status: { type: "string", maxLength: 50 }, source: { type: "string", maxLength: 300 } }, additionalProperties: false },
  },
  {
    name: "noir_update_curiosity",
    description: "Update a Curiosity entry in NØIR. Call only after user approval.",
    inputSchema: { type: "object", required: ["id"], properties: { id: { type: "string", minLength: 1 }, question: { type: "string", minLength: 1, maxLength: 1000 }, subject: { type: "string", maxLength: 100 }, status: { type: "string", maxLength: 50 }, source: { type: "string", maxLength: 300 } }, additionalProperties: false },
  },
  {
    name: "noir_create_project",
    description: "Create a Project Lab project in NØIR. Call only after user approval.",
    inputSchema: { type: "object", required: ["title"], properties: { title: { type: "string", minLength: 1, maxLength: 180 }, goal: { type: "string", maxLength: 1000 }, status: { type: "string", maxLength: 50 } }, additionalProperties: false },
  },
  {
    name: "noir_update_project",
    description: "Update a Project Lab project in NØIR. Call only after user approval.",
    inputSchema: { type: "object", required: ["id"], properties: { id: { type: "string", minLength: 1 }, title: { type: "string", minLength: 1, maxLength: 180 }, goal: { type: "string", maxLength: 1000 }, status: { type: "string", maxLength: 50 } }, additionalProperties: false },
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

function makeId(prefix) {
  return `${prefix}_${crypto.randomBytes(12).toString("base64url")}`;
}

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : undefined;
}

function requireValidArgs(args, allowed) {
  if (!args || typeof args !== "object" || Array.isArray(args)) {
    throw new Error("Arguments must be a JSON object.");
  }
  for (const key of Object.keys(args)) {
    if (!allowed.includes(key)) throw new Error(`Unsupported argument: ${key}`);
  }
  return args;
}

function createMcpHandler(loadState, saveState, getToken) {
  return async function handleMcp(req, res) {
    if (req.method === "OPTIONS") return send(res, 204, null);
    if (req.method !== "POST") return send(res, 405, { error: "Use POST for MCP requests." });

    const token = (typeof getToken === "function" ? await getToken() : (process.env.NOIR_MCP_TOKEN || ""));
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
          const tool = TOOLS.find((item) => item.name === toolName);
          if (!tool) {
            return send(res, 200, rpcError(message.id, -32602, "Unknown NØIR tool."));
          }
          let args = message.params?.arguments || {};
          try {
            args = requireValidArgs(args, Object.keys(tool.inputSchema.properties || {}));
          } catch (error) {
            return send(res, 200, rpcError(message.id, -32602, error.message));
          }
          const listTools = ["noir_list_targets", "noir_list_vault", "noir_list_projects"];
          if (listTools.includes(toolName)) {
            if (Object.keys(args).length) return send(res, 200, rpcError(message.id, -32602, "This tool does not accept arguments."));
            const state = await loadState();
            const collection = toolName === "noir_list_targets" ? "targets" : toolName === "noir_list_vault" ? "vault" : "projects";
            result = asText(Array.isArray(state?.[collection]) ? state[collection] : []);
            break;
          }
          if (typeof saveState !== "function") {
            return send(res, 200, rpcError(message.id, -32603, "This NØIR server cannot persist changes."));
          }
          const state = await loadState();
          if (!Array.isArray(state.targets)) state.targets = [];
          if (!Array.isArray(state.curiosity)) state.curiosity = [];
          if (!Array.isArray(state.vault)) state.vault = [];
          if (!Array.isArray(state.projects)) state.projects = [];

          const applyFields = (item, fields) => {
            for (const [key, value] of Object.entries(fields)) if (value !== undefined) item[key] = value;
            item.updatedAt = "Just now";
          };

          if (toolName === "noir_create_target") {
            const title = cleanText(args.title, 180);
            if (!title) return send(res, 200, rpcError(message.id, -32602, "title is required."));
            const item = { id: makeId("t"), title, domain: cleanText(args.domain, 50) || "All domains", type: args.type || "mastery", subject: cleanText(args.subject, 100) || "General", why: cleanText(args.why, 1000) || "", status: "Active", milestones: [], dependencies: [], concepts: [] };
            state.targets.unshift(item);
            await saveState(state);
            result = asText({ created: true, item });
          } else if (toolName === "noir_update_target") {
            const item = state.targets.find((entry) => entry.id === args.id);
            if (!item) return send(res, 200, rpcError(message.id, -32602, "Target not found."));
            applyFields(item, { title: cleanText(args.title, 180), subject: cleanText(args.subject, 100), type: args.type, why: cleanText(args.why, 1000), status: cleanText(args.status, 50) });
            await saveState(state);
            result = asText({ updated: true, item });
          } else if (toolName === "noir_delete_target") {
            const countBefore = state.targets.length;
            state.targets = state.targets.filter((entry) => entry.id !== args.id);
            if (state.targets.length === countBefore) return send(res, 200, rpcError(message.id, -32602, "Target not found."));
            await saveState(state);
            result = asText({ deleted: true, id: args.id });
          } else if (toolName === "noir_create_vault_item") {
            const title = cleanText(args.title, 180);
            if (!title) return send(res, 200, rpcError(message.id, -32602, "title is required."));
            const item = { id: makeId("v"), title, type: cleanText(args.type, 50) || "Note", subject: cleanText(args.subject, 100) || "General", concepts: Array.isArray(args.concepts) ? args.concepts.slice(0, 30).map((value) => cleanText(value, 100)).filter(Boolean) : [], credibility: "MCP external client", summary: cleanText(args.summary, 1000) || "", body: cleanText(args.body, 10000) || "", linkedTargetIds: [], updatedAt: "Just now" };
            state.vault.unshift(item);
            await saveState(state);
            result = asText({ created: true, item });
          } else if (toolName === "noir_update_vault_item") {
            const item = state.vault.find((entry) => entry.id === args.id);
            if (!item) return send(res, 200, rpcError(message.id, -32602, "Vault item not found."));
            applyFields(item, { title: cleanText(args.title, 180), subject: cleanText(args.subject, 100), type: cleanText(args.type, 50), summary: cleanText(args.summary, 1000), body: cleanText(args.body, 10000), concepts: Array.isArray(args.concepts) ? args.concepts.slice(0, 30).map((value) => cleanText(value, 100)).filter(Boolean) : undefined });
            await saveState(state);
            result = asText({ updated: true, item });
          } else if (toolName === "noir_delete_vault_item") {
            const countBefore = state.vault.length;
            state.vault = state.vault.filter((entry) => entry.id !== args.id);
            if (state.vault.length === countBefore) return send(res, 200, rpcError(message.id, -32602, "Vault item not found."));
            await saveState(state);
            result = asText({ deleted: true, id: args.id });
          } else if (toolName === "noir_create_curiosity") {
            const question = cleanText(args.question, 1000);
            if (!question) return send(res, 200, rpcError(message.id, -32602, "question is required."));
            const item = { id: makeId("c"), question, subject: cleanText(args.subject, 100) || "General", status: cleanText(args.status, 50) || "Captured", source: cleanText(args.source, 300) || "External MCP client", concepts: [], suggestedAction: "", createdAt: "Just now" };
            state.curiosity.unshift(item);
            await saveState(state);
            result = asText({ created: true, item });
          } else if (toolName === "noir_update_curiosity") {
            const item = state.curiosity.find((entry) => entry.id === args.id);
            if (!item) return send(res, 200, rpcError(message.id, -32602, "Curiosity entry not found."));
            applyFields(item, { question: cleanText(args.question, 1000), subject: cleanText(args.subject, 100), status: cleanText(args.status, 50), source: cleanText(args.source, 300) });
            await saveState(state);
            result = asText({ updated: true, item });
          } else if (toolName === "noir_create_project") {
            const title = cleanText(args.title, 180);
            if (!title) return send(res, 200, rpcError(message.id, -32602, "title is required."));
            const item = { id: makeId("p"), title, goal: cleanText(args.goal, 1000) || "", status: cleanText(args.status, 50) || "Scoping", originCuriosity: "External MCP client", requiredKnowledge: [], repoLink: "", finalExplanation: "", tasks: [] };
            state.projects.unshift(item);
            await saveState(state);
            result = asText({ created: true, item });
          } else if (toolName === "noir_update_project") {
            const item = state.projects.find((entry) => entry.id === args.id);
            if (!item) return send(res, 200, rpcError(message.id, -32602, "Project not found."));
            applyFields(item, { title: cleanText(args.title, 180), goal: cleanText(args.goal, 1000), status: cleanText(args.status, 50) });
            await saveState(state);
            result = asText({ updated: true, item });
          }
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
