(function (root) {
  "use strict";

  const PROTOCOL_VERSION = "2025-03-26";
  const VAULT_KEY = "noir_mcp_vault_v1";
  const PBKDF2_ITERATIONS = 310000;

  function validateEndpoint(value) {
    let url;
    try {
      url = new URL(String(value || "").trim());
    } catch (_) {
      throw new Error("Enter a valid MCP endpoint URL.");
    }
    const localHost = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (!["https:", ...(localHost ? ["http:"] : [])].includes(url.protocol)) {
      throw new Error("MCP endpoints must use HTTPS (HTTP is allowed only for localhost).");
    }
    if (url.username || url.password || url.hash || url.search) {
      throw new Error("Endpoint URLs cannot contain credentials, query parameters, or fragments.");
    }
    if (!url.hostname || url.href.length > 2048) {
      throw new Error("Enter a valid MCP endpoint URL.");
    }
    return url.href;
  }

  function validateHeaders(headers) {
    if (headers === undefined) return {};
    if (!headers || typeof headers !== "object" || Array.isArray(headers)) {
      throw new Error("Headers must be a JSON object.");
    }
    const entries = Object.entries(headers);
    if (entries.length > 50) throw new Error("A server can define at most 50 authentication headers.");
    const seen = new Set();
    return Object.fromEntries(entries.map(([name, value]) => {
      const lowerName = name.toLowerCase();
      if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name) ||
          /^(host|content-length|connection|transfer-encoding|cookie|cookie2|origin|referer|accept-encoding|keep-alive|upgrade|via|te|trailer|proxy-authorization|accept|content-type|mcp-session-id)$/i.test(name) ||
          lowerName.startsWith("proxy-") || lowerName.startsWith("sec-") || seen.has(lowerName)) {
        throw new Error("An authentication header is invalid, duplicated, or cannot be sent safely by the browser.");
      }
      seen.add(lowerName);
      if (typeof value !== "string" || /[\r\n]/.test(value) || value.length > 8192) {
        throw new Error("Authentication header values must be single-line text.");
      }
      return [name, value];
    }));
  }

  function validateServer(server) {
    if (!server || typeof server !== "object" || Array.isArray(server)) {
      throw new Error("Each MCP server configuration must be an object.");
    }
    const unsupported = Object.keys(server).filter((key) => !["url", "headers", "description"].includes(key));
    if (unsupported.length) {
      const transportOrAuth = unsupported.some((key) => ["command", "args", "env", "type", "oauth", "auth", "authentication", "client_id", "client_secret"].includes(key.toLowerCase()));
      throw new Error(transportOrAuth
        ? "This configuration includes a command transport or unsupported authentication (such as OAuth). NØIR supports remote Streamable HTTP MCP endpoints with optional HTTP headers only."
        : `Unsupported MCP configuration field: ${unsupported[0]}. Nothing was imported.`);
    }
    if (typeof server.url !== "string") throw new Error("Each MCP server needs a remote URL.");
    if (server.description !== undefined && typeof server.description !== "string") {
      throw new Error("Server descriptions must be text.");
    }
    return {
      url: validateEndpoint(server.url),
      description: String(server.description || "").trim().slice(0, 500),
      headers: validateHeaders(server.headers),
    };
  }

  function parseImport(source) {
    if (typeof source !== "string" || source.length > 100_000) {
      throw new Error("The configuration must be text no larger than 100 KB.");
    }
    let config;
    try {
      config = JSON.parse(source);
    } catch (_) {
      throw new Error("The configuration is not valid JSON.");
    }
    if (!config || typeof config !== "object" || Array.isArray(config) ||
        Object.keys(config).some((key) => key !== "mcpServers") ||
        !config.mcpServers || typeof config.mcpServers !== "object" ||
        Array.isArray(config.mcpServers)) {
      const unsupported = config && typeof config === "object" ? Object.keys(config).find((key) => key !== "mcpServers") : null;
      throw new Error(unsupported
        ? `Unsupported top-level configuration field: ${unsupported}. Nothing was imported.`
        : "Expected a configuration containing an mcpServers object.");
    }
    const entries = Object.entries(config.mcpServers);
    if (!entries.length || entries.length > 25) {
      throw new Error("Add between 1 and 25 MCP servers.");
    }
    return entries.map(([name, value]) => {
      const cleanName = name.trim();
      if (!cleanName || cleanName.length > 80) throw new Error("Server names must be 1–80 characters.");
      return { name: cleanName, ...validateServer(value) };
    });
  }

  async function deriveKey(passphrase, salt) {
    const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  function toBase64(bytes) {
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return btoa(binary);
  }

  async function readResponseText(response, maxBytes = 1_000_000) {
    if (!response.body?.getReader) {
      const text = await response.text();
      if (new TextEncoder().encode(text).length > maxBytes) throw new Error("MCP server response was too large.");
      return text;
    }
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("MCP server response was too large.");
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return new TextDecoder().decode(bytes);
  }

  async function encryptVault(passphrase, servers) {
    if (!passphrase || passphrase.length < 12) throw new Error("Use a vault passphrase with at least 12 characters.");
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt);
    const plain = new TextEncoder().encode(JSON.stringify(servers));
    const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
    return {
      version: 1,
      salt: toBase64(salt),
      iv: toBase64(iv),
      data: toBase64(new Uint8Array(cipher)),
    };
  }

  async function decryptVault(passphrase, record) {
    if (!record || record.version !== 1) throw new Error("The MCP credential vault has an unsupported format.");
    try {
      const key = await deriveKey(passphrase, Uint8Array.from(atob(record.salt), (c) => c.charCodeAt(0)));
      const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: Uint8Array.from(atob(record.iv), (c) => c.charCodeAt(0)) },
        key,
        Uint8Array.from(atob(record.data), (c) => c.charCodeAt(0))
      );
      const servers = JSON.parse(new TextDecoder().decode(plain));
      if (!Array.isArray(servers)) throw new Error();
      return servers;
    } catch (_) {
      throw new Error("Could not unlock the MCP vault. Check the passphrase.");
    }
  }

  function buildOutgoingConfig(origin, token) {
    if (typeof origin !== "string" || typeof token !== "string" || token.length < 32) {
      throw new Error("Outgoing MCP is not configured.");
    }
    const endpoint = validateEndpoint(`${origin.replace(/\/$/, "")}/api/mcp`);
    return {
      mcpServers: {
        noir: {
          url: endpoint,
          headers: { Authorization: `Bearer ${token}` },
        },
      },
    };
  }

  class RemoteMcpClient {
    constructor(server) {
      this.server = server;
      this.sessionId = "";
      this.requestId = 0;
      this.connected = false;
    }

    async request(method, params = {}) {
      const headers = {
        Accept: "application/json, text/event-stream",
        "Content-Type": "application/json",
        ...this.server.headers,
      };
      if (this.sessionId) headers["Mcp-Session-Id"] = this.sessionId;
      const id = ++this.requestId;
      let response;
      try {
        response = await fetch(this.server.url, {
          method: "POST",
          headers,
          body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(30_000),
        });
      } catch (_) {
        this.connected = false;
        this.sessionId = "";
        throw new Error("Could not reach this MCP server. Check the endpoint, network, and its CORS/HTTP configuration.");
      }
      const sessionId = response.headers.get("Mcp-Session-Id");
      if (sessionId) this.sessionId = sessionId;
      if (!response.ok) {
        if (![404, 405].includes(response.status)) this.connected = false;
        throw new Error(`MCP server returned HTTP ${response.status}.`);
      }
      const contentType = response.headers.get("content-type") || "";
      if (response.status === 202) return null;
      if (contentType.includes("text/event-stream")) {
        const text = await readResponseText(response);
        const events = text.split(/\r?\n\r?\n/).flatMap((chunk) =>
          chunk.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim())
        );
        for (const event of events) {
          try {
            const result = JSON.parse(event);
            if (result.id === id || result.id === undefined) return this.checkResult(result);
          } catch (_) {}
        }
        throw new Error("MCP server returned an invalid or incomplete event-stream response.");
      }
      let result;
      try {
        result = JSON.parse(await readResponseText(response));
      } catch (_) {
        throw new Error("MCP server returned an invalid response.");
      }
      return this.checkResult(result);
    }

    checkResult(result) {
      if (result?.error) {
        const message = String(result.error.message || "");
        const secrets = Object.values(this.server.headers).filter(Boolean);
        const safeMessage = secrets.reduce((text, secret) => text.split(secret).join("[redacted]"), message);
        throw new Error(safeMessage.slice(0, 300) || "MCP request failed.");
      }
      return result?.result;
    }

    async connect() {
      const initialization = await this.request("initialize", {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: {},
        clientInfo: { name: "noir", version: "1.0.0" },
      });
      if (initialization?.protocolVersion !== PROTOCOL_VERSION) {
        throw new Error("The MCP server selected an unsupported protocol version.");
      }
      await this.notify("notifications/initialized");
      this.connected = true;
      return this.discover();
    }

    async notify(method) {
      const headers = {
        Accept: "application/json, text/event-stream",
        "Content-Type": "application/json",
        ...this.server.headers,
      };
      if (this.sessionId) headers["Mcp-Session-Id"] = this.sessionId;
      try {
        const response = await fetch(this.server.url, {
          method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", method, params: {} }),
          cache: "no-store", redirect: "error", signal: AbortSignal.timeout(30_000),
        });
        if (!response.ok) throw new Error(`MCP server returned HTTP ${response.status}.`);
      } catch (error) {
        if (error instanceof TypeError) throw new Error("Could not complete MCP initialization. Check the endpoint and its CORS/HTTP configuration.");
        throw error;
      }
    }

    async discover() {
      const methods = ["tools/list", "resources/list", "prompts/list"];
      const results = await Promise.all(methods.map(async (method) => {
        try {
          const result = await this.request(method);
          return result || {};
        } catch (error) {
          if (/HTTP 404|HTTP 405|Method not found/i.test(error.message)) return {};
          throw error;
        }
      }));
      return {
        tools: Array.isArray(results[0].tools) ? results[0].tools : [],
        resources: Array.isArray(results[1].resources) ? results[1].resources : [],
        prompts: Array.isArray(results[2].prompts) ? results[2].prompts : [],
      };
    }

    async disconnect() {
      if (this.sessionId) {
        const headers = { ...this.server.headers, "Mcp-Session-Id": this.sessionId };
        try { await fetch(this.server.url, { method: "DELETE", headers, cache: "no-store", redirect: "error" }); } catch (_) {}
      }
      this.connected = false;
      this.sessionId = "";
    }

    async callTool(name, args) {
      return this.request("tools/call", { name, arguments: args });
    }
  }

  const api = { PROTOCOL_VERSION, VAULT_KEY, validateEndpoint, validateHeaders, validateServer, parseImport, buildOutgoingConfig, encryptVault, decryptVault, RemoteMcpClient };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.NoirMcp = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
