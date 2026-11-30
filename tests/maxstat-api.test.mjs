import assert from "node:assert/strict";
import test from "node:test";

async function client() {
  try {
    return await import("../scripts/maxstat-api.mjs");
  } catch (error) {
    assert.fail(`MaxStat JSON client must load: ${error.message}`);
  }
}

test("JSON requests use the token header only and refuse ambient credentials and redirects", async () => {
  const { fetchMaxstatJson } = await client();
  const result = await fetchMaxstatJson("/api/v1/channels?limit=1&offset=0", {
    token: "test-api-token",
    fetchImpl: async (url, options) => {
      assert.equal(String(url), "https://maxstat.ru/api/v1/channels?limit=1&offset=0");
      assert.equal(options.method, "GET");
      assert.equal(options.headers["X-API-Token"], "test-api-token");
      assert.equal(options.headers.Accept, "application/json");
      assert.equal(options.redirect, "manual");
      assert.equal(options.credentials, "omit");
      assert(options.signal instanceof AbortSignal);
      return Response.json({ total: 731074 });
    },
  });
  assert.deepEqual(result, { total: 731074 });
});

test("missing and invalid tokens are rejected before any network request", async () => {
  const { fetchMaxstatJson } = await client();
  for (const token of [null, "", " ", " token", "token ", "token\nsecret", "token\rsecret", "token\tsecret", 123, {}, "токен"]) {
    await assert.rejects(fetchMaxstatJson("/api/openapi.json", {
      token,
      fetchImpl: async () => assert.fail("invalid token must not reach fetch"),
    }), /MAXSTAT_API_TOKEN/);
  }
});

test("API paths cannot send credentials to another origin or outside /api/", async () => {
  const { fetchMaxstatJson } = await client();
  for (const apiPath of [
    "https://maxstat.ru/api/openapi.json", "https://user:password@maxstat.ru/api/openapi.json",
    "//example.com/api/", "https://example.com/api/", "/service", "/api", "/api/../service",
    "/api/%2e%2e/service", "/api/\\example.com", "/api/\nopenapi.json", "/api/openapi.json#fragment",
    "/api/%2e%2e%2fservice", "/api/%5c..%5cservice",
    null, {},
  ]) {
    await assert.rejects(fetchMaxstatJson(apiPath, {
      token: "test-api-token",
      fetchImpl: async () => assert.fail("invalid path must not reach fetch"),
    }), /API path/);
  }
});

test("redirect and HTTP error responses are rejected without exposing body or location", async () => {
  const { fetchMaxstatJson } = await client();
  for (const status of [301, 302, 307, 308, 400, 401, 429, 500]) {
    await assert.rejects(fetchMaxstatJson("/api/openapi.json", {
      token: "test-api-token",
      fetchImpl: async () => new Response("test-api-token private error details", {
        status, headers: { location: "https://example.com/test-api-token", "content-type": "application/json" },
      }),
    }), (error) => error.message.includes(String(status)) && !error.message.includes("test-api-token") && !error.message.includes("private"));
  }
});

test("non-JSON, malformed JSON and request errors never expose token or response text", async () => {
  const { fetchMaxstatJson } = await client();
  for (const fetchImpl of [
    async () => new Response("test-api-token private details", { headers: { "content-type": "text/html" } }),
    async () => new Response("test-api-token private details", { headers: { "content-type": "application/json" } }),
    async () => ({ ok: true, redirected: false, status: 200, headers: new Headers({ "content-type": "application/json" }), json: async () => { throw new Error("test-api-token private details"); } }),
    async () => { throw new Error("request failed for test-api-token private details"); },
  ]) {
    await assert.rejects(fetchMaxstatJson("/api/openapi.json", { token: "test-api-token", fetchImpl }),
      (error) => !error.message.includes("test-api-token") && !error.message.includes("private") && error.cause === undefined);
  }
});

test("an already-followed redirect is refused even when its final response is successful JSON", async () => {
  const { fetchMaxstatJson } = await client();
  await assert.rejects(fetchMaxstatJson("/api/openapi.json", {
    token: "test-api-token",
    fetchImpl: async () => ({ redirected: true, ok: true, status: 200, json: async () => assert.fail("redirected JSON must not be read") }),
  }), /redirects/);
});
