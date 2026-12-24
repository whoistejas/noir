/* ============================================================
   Astra OS — Local Backend Server (Zero-dependency Node.js)
   • Serves static frontend files at http://localhost:8765
   • Keeps GEMINI_API_KEY strictly on the server (.env / env var)
   • Frontend NEVER calls Gemini directly
   ============================================================ */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { createMcpHandler } = require("./mcp-server");

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8765);
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

// Load .env file safely without external dependencies
function loadEnvFile() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (key && !(key in process.env)) process.env[key] = val;
  }
}

loadEnvFile();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".woff2": "font/woff2",
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 200_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

async function callGemini(prompt, { jsonMode = false, retries = 2 } = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error("GEMINI_API_KEY is not configured on the backend.");
    err.status = 503;
    throw err;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`;
  const payload = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.35,
      ...(jsonMode ? { responseMimeType: "application/json" } : {}),
    },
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
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return text.trim();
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

const server = http.createServer(async (req, res) => {
  const parsed = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = parsed.pathname;

  try {
    if (pathname === "/api/mcp/setup") {
      const credentialFile = path.join(ROOT, ".mcp-credential.json");
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
      }
      if (!["GET", "POST"].includes(req.method)) return sendJson(res, 405, { error: "Use GET or POST." });
      let body = {};
      if (req.method === "POST") body = await readBody(req);
      let token = process.env.NOIR_MCP_TOKEN || "";
      if (token.length < 32) {
        let saved = null;
        if (fs.existsSync(credentialFile)) {
          try { saved = JSON.parse(fs.readFileSync(credentialFile, "utf8") || "null"); } catch (_) {}
        }
        token = typeof saved?.token === "string" ? saved.token : "";
        if (body.reset === true || token.length < 32) {
          token = require("crypto").randomBytes(32).toString("base64url");
          fs.writeFileSync(credentialFile, JSON.stringify({ token }), "utf8", { mode: 0o600 });
          try { fs.chmodSync(credentialFile, 0o600); } catch (_) {}
        }
      }
      return sendJson(res, 200, { token });
    }

    if (pathname === "/api/mcp") {
      if (req.method !== "OPTIONS") {
        try {
          req.body = await readBody(req);
        } catch (_) {
          return sendJson(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Invalid JSON request." } });
        }
      }
      const mcpHandler = createMcpHandler(async () => {
        const syncFile = path.join(ROOT, ".sync-state.json");
        if (!fs.existsSync(syncFile)) return {};
        const saved = JSON.parse(fs.readFileSync(syncFile, "utf8") || "{}");
        return saved?.state && typeof saved.state === "object" ? saved.state : saved;
      }, async (state) => {
        const syncFile = path.join(ROOT, ".sync-state.json");
        let prevRev = 0, prevTs = 0;
        if (fs.existsSync(syncFile)) {
          try {
            const current = JSON.parse(fs.readFileSync(syncFile, "utf8") || "{}");
            prevRev = Number(current._rev || 0);
            prevTs = Number(current._updatedAt || 0);
          } catch (_) {}
        }
        state._rev = prevRev + 1;
        state._updatedAt = Math.max(Date.now(), prevTs + 1);
        fs.writeFileSync(syncFile, JSON.stringify(state), "utf8");
      }, async () => {
        if ((process.env.NOIR_MCP_TOKEN || "").length >= 32) return process.env.NOIR_MCP_TOKEN;
        const credentialFile = path.join(ROOT, ".mcp-credential.json");
        if (!fs.existsSync(credentialFile)) return "";
        try {
          const saved = JSON.parse(fs.readFileSync(credentialFile, "utf8") || "null");
          return typeof saved?.token === "string" ? saved.token : "";
        } catch (_) {
          return "";
        }
      });
      return await mcpHandler(req, res);
    }

    /* ---------- Local Cross-Tab / Cross-Device Sync Endpoint ---------- */
    const syncFile = path.join(ROOT, ".sync-state.json");
    if (pathname === "/api/sync" && req.method === "GET") {
      if (!fs.existsSync(syncFile)) return sendJson(res, 200, { exists: false, rev: 0, updatedAt: 0 });
      const raw = fs.readFileSync(syncFile, "utf8");
      const parsedState = raw ? JSON.parse(raw) : null;
      if (!parsedState || typeof parsedState !== "object") return sendJson(res, 200, { exists: false, rev: 0, updatedAt: 0 });
      return sendJson(res, 200, {
        exists: true,
        rev: Number(parsedState._rev || 0),
        updatedAt: Number(parsedState._updatedAt || 0),
        state: parsedState,
      });
    }
    if (pathname === "/api/sync" && (req.method === "POST" || req.method === "PUT")) {
      const body = await readBody(req);
      const incoming = body && typeof body.state === "object" && body.state ? body.state : body;
      if (!incoming || typeof incoming !== "object") return sendJson(res, 400, { error: "Invalid state payload." });
      let prevRev = 0, prevTs = 0;
      if (fs.existsSync(syncFile)) {
        try {
          const cur = JSON.parse(fs.readFileSync(syncFile, "utf8") || "{}");
          prevRev = Number(cur._rev || 0);
          prevTs = Number(cur._updatedAt || 0);
        } catch (_) {}
      }
      const nextRev = prevRev + 1;
      const nextTs = Math.max(Date.now(), prevTs + 1);
      incoming._rev = nextRev;
      incoming._updatedAt = nextTs;
      fs.writeFileSync(syncFile, JSON.stringify(incoming), "utf8");
      return sendJson(res, 200, { ok: true, rev: nextRev, updatedAt: nextTs });
    }

    /* ---------- Backend AI Endpoints ---------- */
    if (req.method === "GET" && pathname === "/api/ai/status") {
      return sendJson(res, 200, {
        configured: Boolean(process.env.GEMINI_API_KEY),
        model: MODEL,
      });
    }

    if (req.method === "POST" && pathname === "/api/ai/analyze-topic") {
      const { title = "" } = await readBody(req);
      const cleanTitle = String(title).trim();
      if (!cleanTitle) return sendJson(res, 400, { error: "Topic title is required." });

      const prompt = `Tell all the things that i have to cover in ${cleanTitle} to master it and Provide them in points`;
      const raw = await callGemini(prompt, { jsonMode: false });

      // Parse bullet/numbered points returned by Gemini into clean checklist items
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

      if (!subtopics.length) return sendJson(res, 502, { error: "Backend AI returned empty points." });
      return sendJson(res, 200, { subtopics, raw, model: MODEL });
    }

    if (req.method === "POST" && pathname === "/api/ai/sat-plan") {
      const {
        currentScore = "Unknown",
        targetScore = "1500+",
        timeframe = "8 weeks",
        dailyTime = "1 hr/day",
        section = "Both Math & Reading/Writing",
        weaknesses = [],
        notes = "",
      } = await readBody(req);

      const weakList = Array.isArray(weaknesses) && weaknesses.length ? weaknesses.join(", ") : "Not specified";
      const prompt = [
        `You are an elite Digital SAT strategist inside NØIR.`,
        `Build a personalized, realistic SAT preparation workflow from this student profile:`,
        `- Current / baseline score: ${currentScore}`,
        `- Target score: ${targetScore}`,
        `- Time until exam: ${timeframe}`,
        `- Daily study time: ${dailyTime}`,
        `- Section focus: ${section}`,
        `- Weakest areas: ${weakList}`,
        `- Extra context: ${notes || "None"}`,
        ``,
        `Return ONLY valid JSON matching this exact schema:`,
        `{`,
        `  "summary": "1-2 sentence strategy summary tailored to their score gap and timeline",`,
        `  "tasks": [`,
        `    {`,
        `      "title": "Concise action-oriented phase/task title (max 5 words)",`,
        `      "type": "mastery" | "performance" | "habit",`,
        `      "why": "One crisp line explaining why this task closes their score gap",`,
        `      "effort": "e.g., 4 hrs/wk",`,
        `      "subtopics": ["Specific actionable drill or concept 1", "Item 2", "..."]`,
        `    }`,
        `  ]`,
        `}`,
        `Generate 4 to 5 well-sequenced tasks, each with 5 to 8 concrete, tickable subtopics. Keep every string concise and practical for the Digital SAT.`,
      ].join("\n");

      const raw = await callGemini(prompt, { jsonMode: true });
      const parsedJson = JSON.parse(raw);
      const tasks = Array.isArray(parsedJson?.tasks) ? parsedJson.tasks : [];
      if (!tasks.length) return sendJson(res, 502, { error: "Gemini returned an empty SAT plan." });

      return sendJson(res, 200, {
        summary: String(parsedJson?.summary || "").trim(),
        tasks: tasks.map((t) => ({
          title: String(t?.title || "SAT Focus Task").trim(),
          type: ["mastery", "performance", "habit"].includes(t?.type) ? t.type : "performance",
          why: String(t?.why || "Personalized SAT milestone.").trim(),
          effort: String(t?.effort || dailyTime).trim(),
          subtopics: Array.isArray(t?.subtopics)
            ? t.subtopics.map((s) => String(s).trim()).filter(Boolean)
            : [],
        })),
        model: MODEL,
      });
    }

    if (req.method === "POST" && pathname === "/api/ai/mentor") {
      const { prompt = "", depth = "16", domain = "All domains" } = await readBody(req);
      const cleanPrompt = String(prompt).trim();
      if (!cleanPrompt) return sendJson(res, 400, { error: "Prompt is required." });

      const depthLabel = depth === "12" ? "simple ELI-12" : depth === "adv" ? "rigorous university-level" : "clear high-school / age-16";
      const systemPrompt = [
        `You are Astra Mentor — a calm, concise intellectual mentor and planner.`,
        `Current focus domain: ${domain}. Target explanation depth: ${depthLabel}.`,
        `Rules: Give hints before full answers when solving problems. Connect ideas across math, physics, SAT, and technology when helpful. Never invent facts you aren't sure about.`,
        `User question: ${cleanPrompt}`,
      ].join("\n\n");

      const reply = await callGemini(systemPrompt);
      return sendJson(res, 200, { reply, model: MODEL });
    }

    /* ---------- Static File Serving ---------- */
    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJson(res, 405, { error: "Method not allowed" });
    }

    let filePath = path.join(ROOT, pathname === "/" ? "index.html" : pathname);
    // Prevent directory traversal & never serve .env or server.js
    const rel = path.relative(ROOT, filePath);
    if (
      rel.startsWith("..") ||
      path.isAbsolute(rel) ||
      rel === ".env" ||
      rel === ".env.example" ||
      rel === "server.js"
    ) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(ROOT, "index.html");
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    const status = err.status || 500;
    sendJson(res, status, { error: err.message || "Internal server error" });
  }
});

server.listen(PORT, () => {
  const configured = Boolean(process.env.GEMINI_API_KEY);
  console.log(`NØIR backend running at http://localhost:${PORT}`);
  console.log(`Gemini backend AI: ${configured ? `CONNECTED (${MODEL})` : "NOT CONFIGURED (add GEMINI_API_KEY to .env)"}`);
});
