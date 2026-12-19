/* Vercel Serverless Function: POST /api/ai/analyze-topic */
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

async function callGemini(prompt, retries = 2) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error("GEMINI_API_KEY is not configured in Vercel Environment Variables.");
    err.status = 503;
    throw err;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`;
  const payload = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.35 },
  };

  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = await response.json();
      return (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    }

    if ((response.status === 503 || response.status === 429) && attempt < retries) {
      await new Promise((r) => setTimeout(r, 900 * (attempt + 1)));
      continue;
    }

    const detail = await response.text().catch(() => "");
    const err = new Error(`Gemini API error (${response.status}): ${detail.slice(0, 240)}`);
    err.status = 502;
    throw err;
  }
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const cleanTitle = String(body.title || "").trim();
    if (!cleanTitle) {
      return res.status(400).json({ error: "Topic title is required." });
    }

    const prompt = `Tell all the things that i have to cover in ${cleanTitle} to master it and Provide them in points`;
    const raw = await callGemini(prompt);

    const subtopics = raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^([-*•]|\d+[.)])\s+/.test(line))
      .map((line) =>
        line
          .replace(/^([-*•]|\d+[.)])\s+/, "")
          .replace(/\*\*/g, "")
          .replace(/`([^`]+)`/g, "$1")
          .trim()
      )
      .filter((line) => line.length > 2 && line.length < 180);

    if (!subtopics.length) {
      return res.status(502).json({ error: "Backend AI returned empty points." });
    }

    return res.status(200).json({ subtopics, raw, model: MODEL });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || "Internal server error" });
  }
};
