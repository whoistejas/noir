"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const clientApi = require("../mcp-client");
const { createMcpHandler } = require("../mcp-server");

test("imports multiple remote servers and their authentication headers", () => {
  const servers = clientApi.parseImport(JSON.stringify({
    mcpServers: {
      docs: { url: "https://docs.example.com/mcp", headers: { Authorization: "Bearer token" } },
      public: { url: "https://public.example.com/mcp" },
    },
  }));
  assert.equal(servers.length, 2);
  assert.equal(servers[0].headers.Authorization, "Bearer token");
  assert.deepEqual(servers[1].headers, {});
});

test("builds the copyable outgoing mcpServers configuration", () => {
  const config = clientApi.buildOutgoingConfig(
    "https://noir.example",
    "0123456789012345678901234567890123456789"
  );
  assert.equal(config.mcpServers.noir.url, "https://noir.example/api/mcp");
  assert.equal(config.mcpServers.noir.headers.Authorization.startsWith("Bearer "), true);
});

test("rejects malformed, unsupported, and unsafe imported configurations", () => {
  assert.throws(() => clientApi.parseImport("{"), /valid JSON/);
  assert.throws(() => clientApi.parseImport('{"mcpServers":{"x":{"command":"node","args":["server.js"]}}}'), /command transport/);
  assert.throws(() => clientApi.parseImport('{"mcpServers":{"x":{"url":"http://example.com/mcp"}}}'), /HTTPS/);
  assert.throws(() => clientApi.parseImport('{"mcpServers":{"x":{"url":"https://example.com/mcp?token=secret"}}}'), /query parameters/);
  assert.throws(() => clientApi.parseImport('{"mcpServers":{"x":{"url":"https://example.com/mcp","extra":true}}}'), /Nothing was imported/);
  assert.throws(() => clientApi.parseImport('{"mcpServers":{"x":{"url":"https://example.com/mcp","headers":{"Authorization":"a","authorization":"b"}}}}'), /duplicated/);
});

test("encrypts MCP credentials and rejects an incorrect vault passphrase", async () => {
  const servers = [{ name: "private", url: "https://example.com/mcp", headers: { Authorization: "Bearer hidden" } }];
  const encrypted = await clientApi.encryptVault("a sufficiently long passphrase", servers);
  assert.equal(JSON.stringify(encrypted).includes("Bearer hidden"), false);
  assert.deepEqual(await clientApi.decryptVault("a sufficiently long passphrase", encrypted), servers);
  await assert.rejects(clientApi.decryptVault("incorrect passphrase", encrypted), /Check the passphrase/);
});

test("negotiates MCP and discovers supported capabilities over Streamable HTTP", async (t) => {
  const originalFetch = global.fetch;
  const requests = [];
  global.fetch = async (url, options) => {
    requests.push({ url, options });
    if (options.method === "DELETE") return new Response(null, { status: 200 });
    const body = JSON.parse(options.body);
    if (body.method === "notifications/initialized") return new Response(null, { status: 202 });
    const results = {
      initialize: { protocolVersion: clientApi.PROTOCOL_VERSION, capabilities: { tools: {} } },
      "tools/list": { tools: [{ name: "lookup" }] },
      "resources/list": { resources: [{ uri: "docs://start", name: "Start" }] },
      "prompts/list": { prompts: [{ name: "summarize" }] },
    };
    return new Response(JSON.stringify({ jsonrpc: "2.0", id: body.id, result: results[body.method] }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Mcp-Session-Id": "test-session" },
    });
  };
  t.after(() => { global.fetch = originalFetch; });
  const remote = new clientApi.RemoteMcpClient({
    url: "https://example.com/mcp",
    headers: { Authorization: "Bearer private" },
  });
  const discovered = await remote.connect();
  assert.equal(remote.connected, true);
  assert.equal(remote.sessionId, "test-session");
  assert.deepEqual(discovered.tools.map((tool) => tool.name), ["lookup"]);
  assert.deepEqual(discovered.resources.map((resource) => resource.uri), ["docs://start"]);
  assert.deepEqual(discovered.prompts.map((prompt) => prompt.name), ["summarize"]);
  assert.equal(requests.every((request) => request.url === "https://example.com/mcp"), true);
  assert.equal(requests.every((request) => request.options.headers.Authorization === "Bearer private"), true);
  await remote.disconnect();
  assert.equal(remote.connected, false);
  await remote.connect();
  assert.equal(remote.connected, true);
});

test("connection failures are safe and never include authentication values", async (t) => {
  const originalFetch = global.fetch;
  global.fetch = async () => { throw new TypeError("network error Bearer sensitive"); };
  t.after(() => { global.fetch = originalFetch; });
  const remote = new clientApi.RemoteMcpClient({
    url: "https://example.com/mcp",
    headers: { Authorization: "Bearer sensitive" },
  });
  await assert.rejects(remote.connect(), (error) => {
    assert.match(error.message, /Could not reach this MCP server/);
    assert.doesNotMatch(error.message, /sensitive/);
    return true;
  });
});

test("outgoing MCP requires a bearer token and exposes writable NØIR tools", async (t) => {
  const originalToken = process.env.NOIR_MCP_TOKEN;
  process.env.NOIR_MCP_TOKEN = "this-is-a-test-token-with-at-least-32-chars";
  t.after(() => {
    if (originalToken === undefined) delete process.env.NOIR_MCP_TOKEN;
    else process.env.NOIR_MCP_TOKEN = originalToken;
  });

  let persistedState = { targets: [{ id: "t_existing", title: "Test" }], curiosity: [], vault: [], projects: [] };
  const handler = createMcpHandler(
    async () => persistedState,
    async (state) => { persistedState = state; }
  );
  const sendRequest = async (body, authorization = "") => {
    const response = { headers: {}, setHeader(name, value) { this.headers[name] = value; }, writeHead(status) { this.status = status; }, end(text) { this.body = text ? JSON.parse(text) : null; } };
    await handler({ method: "POST", headers: { authorization }, body }, response);
    return response;
  };
  assert.equal((await sendRequest({ jsonrpc: "2.0", id: 1, method: "initialize" })).status, 401);
  const auth = `Bearer ${process.env.NOIR_MCP_TOKEN}`;
  const toolsResponse = await sendRequest({ jsonrpc: "2.0", id: 1, method: "tools/list" }, auth);
  assert.equal(toolsResponse.body.result.tools.length, 13);
  assert(toolsResponse.body.result.tools.some((tool) => tool.name === "noir_create_target"));
  assert(toolsResponse.body.result.tools.some((tool) => tool.name === "noir_update_vault_item"));
  const callResponse = await sendRequest({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "noir_list_targets", arguments: {} } }, auth);
  assert.match(callResponse.body.result.content[0].text, /Test/);
  const createResponse = await sendRequest({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "noir_create_target", arguments: { title: "Created by AI", subject: "Physics" } },
  }, auth);
  assert.equal(createResponse.body.result.content[0].text.includes("Created by AI"), true);
  assert.equal(persistedState.targets.some((target) => target.title === "Created by AI"), true);
  const unknown = await sendRequest({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "delete_everything", arguments: {} } }, auth);
  assert.equal(unknown.body.error.code, -32602);
});
