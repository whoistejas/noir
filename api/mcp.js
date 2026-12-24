const { get } = require("@vercel/blob");
const { createMcpHandler } = require("../mcp-server");

const STATE_KEY = "noir-state.json";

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

const handleMcp = createMcpHandler(loadState);

module.exports = async function handler(req, res) {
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
