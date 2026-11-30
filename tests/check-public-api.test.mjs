import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const cli = fileURLToPath(new URL("../scripts/check-public-api.mjs", import.meta.url));

test("schema diagnostics redact a reflected request token", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "maxstat-schema-check-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const preload = path.join(root, "mock-fetch.mjs");
  await writeFile(preload, `
globalThis.fetch = async () => new Response(JSON.stringify({
  paths: { "/reflected": { get: {
    operationId: process.env.MAXSTAT_API_TOKEN, summary: "Search · 3 кредита",
  } } },
}), { headers: { "content-type": "application/json" } });
`);
  const token = "example-user-secret";
  await assert.rejects(execFileAsync(process.execPath, ["--import", preload, cli], {
    env: { ...process.env, MAXSTAT_API_TOKEN: token },
  }), (error) => {
    assert.equal(error.code, 1);
    assert(!`${error.stdout}${error.stderr}`.includes(token));
    assert.match(error.stderr, /\[redacted\]/);
    return true;
  });
});
