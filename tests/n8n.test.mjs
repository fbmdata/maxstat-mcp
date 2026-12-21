import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

for (const kind of ["channels", "posts"]) {
  test(`n8n ${kind} uses one manual search without embedded credentials`, async () => {
    const url = new URL(`../workflows/maxstat-${kind}.json`, import.meta.url);
    const flow = JSON.parse(await readFile(url, "utf8"));
    const [start, client] = flow.nodes;
    assert.equal(flow.active, false);
    assert.equal(flow.nodes.length, 2);
    assert.equal(start.type, "n8n-nodes-base.manualTrigger");
    assert.deepEqual(flow.connections, {
      [start.name]: { main: [[{ node: client.name, type: "main", index: 0 }]] },
    });
    assert.equal(client.type, "@n8n/n8n-nodes-langchain.mcpClient");
    assert.equal(client.credentials, undefined);
    const p = client.parameters;
    assert.equal(p.authentication, "headerAuth");
    assert.equal(p.endpointUrl, "https://maxstat.ru/api/mcp");
    assert.equal(p.serverTransport, "httpStreamable");
    assert.equal(p.tool.value, `search_${kind}`);
    assert.equal(p.inputMode, "json");
    const query = JSON.parse(p.jsonInput.replace(/^=/, ""));
    assert.ok(query.search.trim());
    assert.equal(query.limit, 10);
    assert.equal(query.order, "desc");
    assert.equal(query.order_by, kind === "channels" ? "subscribers" : "views");
    if (kind === "posts") {
      assert.ok(p.jsonInput.startsWith("="));
      assert.equal(flow.settings.timezone, "Europe/Moscow");
      assert.equal(query.is_deleted, false);
      assert.equal(query.date_from, "{{ $today.minus({ days: 7 }).toISODate() }}");
      assert.equal(query.date_to, "{{ $today.minus({ days: 1 }).toISODate() }}");
    }
  });
}
