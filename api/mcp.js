const crypto = require("crypto");
const { get, put } = require("@vercel/blob");
const { createMcpHandler } = require("../mcp-server");

const STATE_KEY = "noir-state.json";
const CREDENTIAL_KEY = "noir-mcp-credential.json";

async function loadState() {
  try {
    const result = await get(STATE_KEY, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return {};
    const text = await new Response(result.stream).text();
    const state = text ? JSON.parse(text) : {};
    return state && typeof state === "object" ? state : {};
  } catch (error) {
    if (error?.name === "BlobNotFoundError" || error?.status === 404) return {};
    throw error;
  }
}

async function saveState(state) {
  const current = await loadState();
  const prevRev = Number(current?._rev || 0);
  const prevTs = Number(current?._updatedAt || 0);
  state._rev = prevRev + 1;
  state._updatedAt = Math.max(Date.now(), prevTs + 1);
  await put(STATE_KEY, JSON.stringify(state), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 0,
  });
}

async function loadOutgoingToken() {
  if ((process.env.NOIR_MCP_TOKEN || "").length >= 32) return process.env.NOIR_MCP_TOKEN;
  try {
    const result = await get(CREDENTIAL_KEY, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return "";
    const data = JSON.parse(await new Response(result.stream).text());
    return typeof data?.token === "string" ? data.token : "";
  } catch (error) {
    if (error?.name === "BlobNotFoundError" || error?.status === 404) return "";
    throw error;
  }
}

async function ensureOutgoingToken(reset = false) {
  if (!reset && (process.env.NOIR_MCP_TOKEN || "").length >= 32) return process.env.NOIR_MCP_TOKEN;
  if (!reset) {
    const existing = await loadOutgoingToken();
    if (existing.length >= 32) return existing;
  }
  const token = crypto.randomBytes(32).toString("base64url");
  await put(CREDENTIAL_KEY, JSON.stringify({ token }), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 0,
  });
  return token;
}

const handleMcp = createMcpHandler(loadState, saveState, loadOutgoingToken);

module.exports = async function handler(req, res) {
  const pathname = new URL(req.url || "/api/mcp", "http://localhost").pathname;
  if (pathname === "/api/mcp/setup") {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") return res.status(204).end();
    if (!["GET", "POST"].includes(req.method)) return res.status(405).json({ error: "Use GET or POST." });
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      if ((process.env.NOIR_MCP_TOKEN || "").length >= 32) return res.status(200).json({ token: process.env.NOIR_MCP_TOKEN });
      return res.status(503).json({ error: "Outgoing MCP storage is not configured." });
    }
    try {
      const body = typeof req.body === "object" ? req.body : {};
      const token = await ensureOutgoingToken(body.reset === true);
      return res.status(200).json({ token });
    } catch (error) {
      return res.status(500).json({ error: "Could not configure outgoing MCP." });
    }
  }

  if (req.method === "OPTIONS") return handleMcp(req, res);
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, Mcp-Session-Id");
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({ error: "Outgoing MCP storage is not configured." });
  }
  return handleMcp(req, res);
};
