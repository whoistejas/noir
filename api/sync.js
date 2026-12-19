/* Vercel Serverless Function: GET / PUT / POST /api/sync
   Persists NØIR state privately in Vercel Blob so every open
   device and tab stays synchronized in real time. */
const { get, put } = require("@vercel/blob");

const STATE_KEY = "noir-state.json";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(503).json({
      error: "Cloud sync store not configured (missing BLOB_READ_WRITE_TOKEN).",
    });
  }

  try {
    if (req.method === "GET") {
      try {
        const result = await get(STATE_KEY, { access: "private" });
        if (!result || result.statusCode !== 200 || !result.stream) {
          return res.status(200).json({ exists: false });
        }
        const text = await new Response(result.stream).text();
        const state = text ? JSON.parse(text) : null;
        if (!state || typeof state !== "object") {
          return res.status(200).json({ exists: false });
        }
        return res.status(200).json({
          exists: true,
          updatedAt: Number(state._updatedAt || 0),
          state,
        });
      } catch (err) {
        if (err && (err.name === "BlobNotFoundError" || err.status === 404)) {
          return res.status(200).json({ exists: false });
        }
        throw err;
      }
    }

    if (req.method === "POST" || req.method === "PUT") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const incoming = body && typeof body.state === "object" && body.state ? body.state : body;
      if (!incoming || typeof incoming !== "object") {
        return res.status(400).json({ error: "Invalid state payload." });
      }
      const updatedAt = Number(incoming._updatedAt || Date.now());
      incoming._updatedAt = updatedAt;

      await put(STATE_KEY, JSON.stringify(incoming), {
        access: "private",
        allowOverwrite: true,
        addRandomSuffix: false,
        contentType: "application/json",
        cacheControlMaxAge: 0,
      });

      return res.status(200).json({ ok: true, updatedAt });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Sync error" });
  }
};
