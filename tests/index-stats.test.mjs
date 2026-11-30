import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFile, writeFile, mkdtemp, mkdir, rm, chmod, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const observed = "2026-11-08T09:59:27.000Z";
const snapshot = {
  source: "https://maxstat.ru/service",
  observed_at: observed,
  channels: 672837,
  posts: 155837316,
  categories: 42,
};
const html = await readFile(new URL("./fixtures/index-stats.html", import.meta.url), "utf8");

async function contract() {
  try {
    return await import("../scripts/index-stats.mjs");
  } catch (error) {
    assert.fail(`index statistics module must load: ${error.message}`);
  }
}

test("public service counters are parsed without rounded values", async () => {
  const { parseIndexStats } = await contract();
  assert.deepEqual(parseIndexStats(html, observed), snapshot);
  assert.deepEqual(parseIndexStats(html.replaceAll("&nbsp;", "\u202f"), observed), snapshot);
  assert.deepEqual(parseIndexStats(html.replaceAll("&nbsp;", "&#160;"), observed), snapshot);
});

test("CAPTCHA pages and missing, repeated or invalid counters are rejected", async () => {
  const { parseIndexStats } = await contract();
  for (const content of [
    "<html><title>Are you not a robot?</title>showcaptcha</html>",
    html.replace("Постов в базе", "Нет данных"),
    html + html,
    html.replace("672&nbsp;837", "672K+"),
    html.replace("672&nbsp;837", "0"),
    html.replace("672&nbsp;837", "672.837"),
  ]) {
    assert.throws(() => parseIndexStats(content, observed));
  }
});

test("script payloads cannot supply missing public counters", async () => {
  const { parseIndexStats } = await contract();
  assert.throws(() => parseIndexStats(`<script>${html}</script>`, observed));
});

test("snapshots require a production source, UTC observation time and positive safe integers", async () => {
  const { validateIndexStats } = await contract();
  assert.doesNotThrow(() => validateIndexStats(snapshot));
  assert.doesNotThrow(() => validateIndexStats({ ...snapshot, source: "https://maxstat.ru/api" }));
  for (const invalid of [
    { ...snapshot, source: "https://maxstat.mindful42.ru/service" },
    { ...snapshot, observed_at: "yesterday" },
    { ...snapshot, observed_at: "2026-02-30T00:00:00.000Z" },
    { ...snapshot, posts: -1 },
    { ...snapshot, posts: "155837316" },
    { ...snapshot, channels: 672.837 },
    { ...snapshot, categories: 0 },
    { ...snapshot, posts: Number.MAX_SAFE_INTEGER + 1 },
  ]) {
    assert.throws(() => validateIndexStats(invalid));
  }
});

const apiSnapshot = {
  source: "https://maxstat.ru/api",
  observed_at: "2026-11-30T10:00:00.000Z",
  channels: 731074,
  posts: 180656263,
  categories: 42,
};

function apiPayloads() {
  return {
    channels: { total: 731074, channels: [], limit: 1, offset: 0 },
    posts: { total: 180656263, posts: [], limit: 1, offset: 0 },
    categories: { categories: Array.from({ length: 42 }, (_, i) => ({ id: i + 1, title: `Category ${i + 1}`, channels_count: i })) },
  };
}

test("API refresh fetches each authenticated source once and keeps exact search totals", async () => {
  const { fetchApiIndexStats } = await contract();
  const payloads = apiPayloads();
  const pending = new Map([
    ["https://maxstat.ru/api/v1/channels?limit=1&offset=0", payloads.channels],
    ["https://maxstat.ru/api/v1/posts?limit=1&offset=0", payloads.posts],
    ["https://maxstat.ru/api/v1/channels/categories", payloads.categories],
  ]);
  const actual = await fetchApiIndexStats({
    token: "test-api-token", observedAt: apiSnapshot.observed_at,
    fetchImpl: async (url, options) => {
      assert.equal(options.headers["X-API-Token"], "test-api-token");
      assert(pending.has(String(url)), "a source was repeated or an unexpected endpoint was called");
      const payload = pending.get(String(url));
      pending.delete(String(url));
      return Response.json(payload);
    },
  });
  assert.equal(pending.size, 0);
  assert.deepEqual(actual, apiSnapshot);
});

test("API snapshots reject missing, rounded and malformed totals or categories", async () => {
  const { parseApiIndexStats } = await contract();
  assert.deepEqual(parseApiIndexStats(apiPayloads(), apiSnapshot.observed_at), apiSnapshot);
  for (const total of [undefined, null, "731074", 0, -1, 12.5, Number.MAX_SAFE_INTEGER + 1, { value: 731074, relation: "gte" }]) {
    for (const name of ["channels", "posts"]) {
      const payloads = apiPayloads();
      payloads[name].total = total;
      assert.throws(() => parseApiIndexStats(payloads, apiSnapshot.observed_at));
    }
  }
  for (const categories of [undefined, null, {}, [], [null], [{ id: 1 }], [{ id: 1, title: "", channels_count: 0 }],
    [{ id: 1, title: "Category", channels_count: -1 }], [{ id: 1, title: "Category", channels_count: "1" }],
    [{ id: 1, title: "Category", channels_count: 0 }, { id: 1, title: "Duplicate", channels_count: 1 }]]) {
    const payloads = apiPayloads();
    payloads.categories = { categories };
    assert.throws(() => parseApiIndexStats(payloads, apiSnapshot.observed_at));
  }
  assert.throws(() => parseApiIndexStats(null, apiSnapshot.observed_at));
});

test("an API source failure stops refresh without unauthenticated HTML fallback", async () => {
  const { fetchApiIndexStats } = await contract();
  const requests = [];
  await assert.rejects(fetchApiIndexStats({
    token: "test-api-token", observedAt: apiSnapshot.observed_at,
    fetchImpl: async (url) => {
      requests.push(String(url));
      if (requests.length === 1) return Response.json(apiPayloads().channels);
      if (requests.length === 2) return new Response("test-api-token private details", { status: 503 });
      assert.fail("failed refresh must not call another source");
    },
  }), (error) => error.message.includes("503") && !error.message.includes("test-api-token"));
  assert.deepEqual(requests, [
    "https://maxstat.ru/api/v1/channels?limit=1&offset=0",
    "https://maxstat.ru/api/v1/posts?limit=1&offset=0",
  ]);
});

function readme() {
  return "# Editorial heading\n\nKeep this text.\n\n" +
    "<!-- maxstat:index:ru:start -->\nOld RU counts\n<!-- maxstat:index:ru:end -->\n\n" +
    "English introduction.\n\n<!-- maxstat:index:en:start -->\nOld EN counts\n<!-- maxstat:index:en:end -->\n\nKeep this footer.\n";
}

test("both README blocks use the same dated snapshot and preserve surrounding prose", async () => {
  const { updateReadmeIndexStats } = await contract();
  const result = updateReadmeIndexStats(readme(), snapshot);
  assert(result.startsWith("# Editorial heading\n\nKeep this text.\n\n"));
  assert(result.endsWith("\n\nKeep this footer.\n"));
  assert(result.includes("English introduction.\n\n"));
  assert.match(result, /672 837/);
  assert.match(result, /155 837 316/);
  assert.match(result, /672,837/);
  assert.match(result, /155,837,316/);
  assert.match(result, /8 ноября 2026 года/);
  assert.match(result, /November 8, 2026/);
  assert.equal(updateReadmeIndexStats(result, snapshot), result);
});

test("API README blocks identify unfiltered search totals and deleted posts in both languages", async () => {
  const { updateReadmeIndexStats } = await contract();
  const result = updateReadmeIndexStats(readme(), apiSnapshot);
  assert.match(result, /731 074/);
  assert.match(result, /180 656 263/);
  assert.match(result, /731,074/);
  assert.match(result, /180,656,263/);
  assert.match(result, /Индекс поиска API/);
  assert.match(result, /Search API totals/);
  assert.match(result, /без фильтров/);
  assert.match(result, /включая удалённые/);
  assert.match(result, /unfiltered/i);
  assert.match(result, /including deleted/);
  assert.equal(result.match(/https:\/\/maxstat\.ru\/api\/docs/g)?.length, 2);
  assert.doesNotMatch(result, /https:\/\/maxstat\.ru\/service/);
});

test("missing or duplicated managed blocks stop a refresh", async () => {
  const { updateReadmeIndexStats } = await contract();
  assert.throws(() => updateReadmeIndexStats("# No markers", snapshot));
  assert.throws(() => updateReadmeIndexStats(readme() + readme(), snapshot));
});

test("README dates use Moscow time at the UTC day boundary", async () => {
  const { updateReadmeIndexStats } = await contract();
  const result = updateReadmeIndexStats(readme(), { ...snapshot, observed_at: "2026-11-08T22:30:00.000Z" });
  assert.match(result, /9 ноября 2026 года/);
  assert.match(result, /November 9, 2026/);
});

test("HTML import rejects invalid dates and missing UTC timezone before normalization", async () => {
  const cli = fileURLToPath(new URL("../scripts/refresh-index-stats.mjs", import.meta.url));
  const input = fileURLToPath(new URL("./fixtures/index-stats.html", import.meta.url));
  for (const observedAt of ["2026-02-30T12:00:00.000Z", "2026-11-08T09:59:27", "2026-11-08T09:59:27.000+00:00"]) {
    await assert.rejects(execFileAsync(process.execPath, [cli, "--from-html", input, "--observed-at", observedAt, "--check-source"]),
      (error) => error.code === 1 && error.stderr.includes("UTC ISO timestamp"));
  }
});

test("normal CLI reads authenticated API totals and prints only a sanitized snapshot", async (t) => {
  const cli = fileURLToPath(new URL("../scripts/refresh-index-stats.mjs", import.meta.url));
  const root = await mkdtemp(path.join(tmpdir(), "maxstat-api-cli-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const preload = path.join(root, "fake-api.mjs");
  await writeFile(preload, `const payloads = ${JSON.stringify(apiPayloads())};
const paths = new Map([
  ["https://maxstat.ru/api/v1/channels?limit=1&offset=0", payloads.channels],
  ["https://maxstat.ru/api/v1/posts?limit=1&offset=0", payloads.posts],
  ["https://maxstat.ru/api/v1/channels/categories", payloads.categories],
]);
globalThis.fetch = async (url, options) => {
  if (!paths.has(String(url)) || options.headers["X-API-Token"] !== "test-api-token") throw new Error("unexpected request");
  const payload = paths.get(String(url));
  paths.delete(String(url));
  return Response.json({ ...payload, private_detail: "test-api-token" });
};
process.on("beforeExit", () => { if (paths.size !== 0) process.exitCode = 1; });
`);
  const { stdout, stderr } = await execFileAsync(process.execPath, ["--import", preload, cli, "--check-source"], {
    env: { ...process.env, MAXSTAT_API_TOKEN: "test-api-token" },
  });
  const actual = JSON.parse(stdout);
  assert.deepEqual(actual, { ...apiSnapshot, observed_at: actual.observed_at });
  assert(Number.isFinite(Date.parse(actual.observed_at)));
  assert.equal(stderr, "");
  assert(!stdout.includes("test-api-token"));
  await assert.rejects(execFileAsync(process.execPath, [cli, "--check-source"], {
    env: { ...process.env, MAXSTAT_API_TOKEN: "" },
  }), (error) => error.code === 1 && error.stderr.includes("MAXSTAT_API_TOKEN"));
});

function gifFor(value) {
  const record = Buffer.from(`maxstat-index:${JSON.stringify(value)}`);
  const chunks = [Buffer.from("474946383961c0031c02000000", "hex")];
  const frame = Buffer.from("21f90400080000002c000000000100010080000000ffffff0202440100", "hex");
  for (let i = 0; i < 150; i += 1) chunks.push(frame);
  chunks.push(Buffer.from([0x21, 0xfe]));
  for (let i = 0; i < record.length; i += 255) {
    const part = record.subarray(i, i + 255);
    chunks.push(Buffer.from([part.length]), part);
  }
  chunks.push(Buffer.from([0, 0x3b]));
  return Buffer.concat(chunks);
}

async function refreshFixture(t, value) {
  const { updateReadmeIndexStats } = await contract();
  const root = await mkdtemp(path.join(tmpdir(), "maxstat-index-refresh-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "data"));
  await mkdir(path.join(root, "assets"));
  const files = {
    "data/index-stats.json": Buffer.from(`${JSON.stringify(value, null, 2)}\n`),
    "README.md": Buffer.from(updateReadmeIndexStats(readme(), value)),
    "assets/maxstat-mcp-demo.gif": gifFor(value),
  };
  for (const [name, content] of Object.entries(files)) await writeFile(path.join(root, name), content);
  return { root, files };
}

test("unchanged source and counters keep the old timestamp across different days without rendering", async (t) => {
  const { refreshIndexStats } = await contract();
  const { root, files } = await refreshFixture(t, apiSnapshot);
  const result = await refreshIndexStats(root, {
    snapshot: { ...apiSnapshot, observed_at: "2026-12-03T10:00:00.000Z" },
    renderDemo: async () => assert.fail("unchanged counts must not be rendered again"),
  });
  assert.deepEqual(result, { changed: false, snapshot: apiSnapshot });
  for (const [name, content] of Object.entries(files)) assert.deepEqual(await readFile(path.join(root, name)), content);
});

test("source migration updates the snapshot, README and GIF even when counts match", async (t) => {
  const { refreshIndexStats, validateDemoIndexStats } = await contract();
  const previous = { ...apiSnapshot, source: "https://maxstat.ru/service", observed_at: observed };
  const { root } = await refreshFixture(t, previous);
  let renders = 0;
  const result = await refreshIndexStats(root, {
    snapshot: apiSnapshot,
    renderDemo: async (statsPath, outputPath) => {
      renders += 1;
      const rendered = JSON.parse(await readFile(statsPath, "utf8"));
      assert.deepEqual(rendered, apiSnapshot);
      await writeFile(outputPath, gifFor(rendered));
    },
  });
  assert.equal(renders, 1);
  assert.deepEqual(result, { changed: true, snapshot: apiSnapshot });
  assert.deepEqual(JSON.parse(await readFile(path.join(root, "data/index-stats.json"), "utf8")), apiSnapshot);
  assert.match(await readFile(path.join(root, "README.md"), "utf8"), /Индекс поиска API/);
  validateDemoIndexStats(await readFile(path.join(root, "assets/maxstat-mcp-demo.gif")), apiSnapshot);
});

test("invalid API snapshots, stale snapshots and failed renders preserve all existing files", async (t) => {
  const { refreshIndexStats } = await contract();
  const { root, files } = await refreshFixture(t, apiSnapshot);
  for (const next of [
    { ...apiSnapshot, posts: "180656263" },
    { ...apiSnapshot, channels: 1, observed_at: observed },
  ]) {
    await assert.rejects(refreshIndexStats(root, {
      snapshot: next, renderDemo: async () => assert.fail("invalid snapshot must not render"),
    }));
  }
  for (const renderDemo of [
    async () => { throw new Error("renderer unavailable"); },
    async (_stats, output) => writeFile(output, "invalid GIF bytes"),
  ]) {
    await assert.rejects(refreshIndexStats(root, {
      snapshot: { ...apiSnapshot, channels: 731075 }, renderDemo,
    }));
  }
  for (const [name, content] of Object.entries(files)) assert.deepEqual(await readFile(path.join(root, name)), content);
});

test("demo renderer distinguishes search API totals from historical service counters", async (t) => {
  const renderer = fileURLToPath(new URL("../scripts/render-demo.py", import.meta.url));
  const root = await mkdtemp(path.join(tmpdir(), "maxstat-demo-source-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const fakeFfmpeg = path.join(root, "fake-ffmpeg");
  await writeFile(fakeFfmpeg, "#!/usr/bin/env python3\nfrom pathlib import Path\nimport sys\nPath(sys.argv[-1]).write_bytes(b'GIF89a;')\n");
  await chmod(fakeFfmpeg, 0o755);
  for (const [name, value, title, source] of [
    ["api", apiSnapshot, "Поиск MaxStat API", "maxstat.ru/api/docs"],
    ["service", snapshot, "База MaxStat", "maxstat.ru/service"],
  ]) {
    const statsPath = path.join(root, `${name}.json`);
    const workDir = path.join(root, name);
    await writeFile(statsPath, JSON.stringify(value));
    await execFileAsync("python3", [renderer, "--stats", statsPath, "--work-dir", workDir, "--output", path.join(root, `${name}.gif`)], {
      env: { ...process.env, MAXSTAT_FFMPEG: fakeFfmpeg, MAXSTAT_FONT_REGULAR: fakeFfmpeg, MAXSTAT_FONT_BOLD: fakeFfmpeg },
    });
    const text = (await Promise.all((await readdir(workDir)).filter((file) => file.startsWith("text-")).map((file) => readFile(path.join(workDir, file), "utf8")))).join("\n");
    assert(text.includes(title));
    assert(text.includes(source));
  }
});

test("source or renderer failures preserve previous data, README and GIF", async (t) => {
  const { refreshIndexStats } = await contract();
  const root = await mkdtemp(path.join(tmpdir(), "maxstat-index-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "data"));
  await mkdir(path.join(root, "assets"));
  const previous = { ...snapshot, observed_at: "2026-11-07T10:00:00.000Z", channels: 670000 };
  const files = {
    "data/index-stats.json": JSON.stringify(previous),
    "README.md": readme(),
    "assets/maxstat-mcp-demo.gif": "previous GIF bytes",
  };
  for (const [name, content] of Object.entries(files)) await writeFile(path.join(root, name), content);

  await assert.rejects(refreshIndexStats(root, {
    html, observedAt: observed,
    renderDemo: async () => { throw new Error("renderer unavailable"); },
  }), /renderer unavailable/);
  await assert.rejects(refreshIndexStats(root, {
    html: "CAPTCHA", observedAt: observed,
    renderDemo: async () => { assert.fail("must not render invalid source data"); },
  }));
  await assert.rejects(refreshIndexStats(root, {
    html, observedAt: "2026-11-06T10:00:00.000Z",
    renderDemo: async () => { assert.fail("unexpected render of stale input"); },
  }), /older/);
  for (const [name, content] of Object.entries(files)) assert.equal(await readFile(path.join(root, name), "utf8"), content);
});
