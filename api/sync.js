/* Vercel Serverless Function: GET / PUT / POST /api/sync
   Server-authoritative monotonic revisioning + private Vercel Blob
   with useCache:false so cross-device updates never disappear. */
const { get, put } = require("@vercel/blob");

const STATE_KEY = "noir-state.json";

async function readCurrentState() {
  try {
    const result = await get(STATE_KEY, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    const state = text ? JSON.parse(text) : null;
    return state && typeof state === "object" ? state : null;
  } catch (err) {
    if (err && (err.name === "BlobNotFoundError" || err.status === 404)) return null;
    throw err;
  }
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(503).json({
      error: "Cloud sync store not configured (missing BLOB_READ_WRITE_TOKEN).",
    });
  }

  try {
    if (req.method === "GET") {
      const state = await readCurrentState();
      if (!state) return res.status(200).json({ exists: false, rev: 0, updatedAt: 0 });
      return res.status(200).json({
        exists: true,
        rev: Number(state._rev || 0),
        updatedAt: Number(state._updatedAt || 0),
        state,
      });
    }

    if (req.method === "POST" || req.method === "PUT") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const incoming = body && typeof body.state === "object" && body.state ? body.state : body;
      if (!incoming || typeof incoming !== "object") {
        return res.status(400).json({ error: "Invalid state payload." });
      }

      // Stamp monotonic server-side revision & timestamp to eliminate clock skew
      const current = await readCurrentState();
      const prevRev = Number(current?._rev || 0);
      const prevTs = Number(current?._updatedAt || 0);
      const nextRev = prevRev + 1;
      const nextTs = Math.max(Date.now(), prevTs + 1);

      incoming._rev = nextRev;
      incoming._updatedAt = nextTs;

      await put(STATE_KEY, JSON.stringify(incoming), {
        access: "private",
        allowOverwrite: true,
        addRandomSuffix: false,
        contentType: "application/json",
        cacheControlMaxAge: 0,
      });

      return res.status(200).json({ ok: true, rev: nextRev, updatedAt: nextTs });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Sync error" });
  }
};
