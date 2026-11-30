#!/usr/bin/env node
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import { fetchApiIndexStats, parseIndexStats, refreshIndexStats } from "./index-stats.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const exec = promisify(execFile);

try {
  const { values } = parseArgs({ options: {
    "from-html": { type: "string" },
    "observed-at": { type: "string" },
    "check-source": { type: "boolean", default: false },
  } });
  let snapshot;
  if (values["from-html"]) {
    if (!values["observed-at"]) throw new Error("HTML import requires --observed-at with its UTC capture time.");
    const observedAt = values["observed-at"];
    if (Date.parse(observedAt) > Date.now() + 60_000) throw new Error("HTML observation time cannot be in the future.");
    const html = await readFile(path.resolve(values["from-html"]), "utf8");
    snapshot = parseIndexStats(html, observedAt);
  } else {
    if (values["observed-at"]) throw new Error("--observed-at is only allowed with --from-html.");
    snapshot = await fetchApiIndexStats();
  }
  if (values["check-source"]) {
    process.stdout.write(`${JSON.stringify(snapshot, null, 2)}\n`);
  } else {
    const result = await refreshIndexStats(root, { snapshot, renderDemo: async (stats, output) => {
      await exec("python3", [path.join(root, "scripts/render-demo.py"), "--stats", stats, "--output", output], { maxBuffer: 1024 * 1024 });
    } });
    process.stdout.write(result.changed ? "Updated index snapshot, README and GIF.\n" : "Index statistics are unchanged.\n");
  }
} catch (error) {
  process.stderr.write(`Index refresh failed: ${error.message}\n`);
  process.exitCode = 1;
}
