#!/usr/bin/env node
import { TOOL_NAMES, validatePublicApi } from "./tool-contract.mjs";
import { fetchMaxstatJson } from "./maxstat-api.mjs";

try {
  const errors = validatePublicApi(await fetchMaxstatJson("/api/openapi.json"));
  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
  process.stdout.write(`Public OpenAPI matches all ${TOOL_NAMES.length} tools and credit costs.\n`);
} catch (error) {
  const token = process.env.MAXSTAT_API_TOKEN;
  let message = error.message;
  if (token) message = message.replaceAll(token, "[redacted]");
  process.stderr.write(`Public API check failed: ${message}\n`);
  process.exitCode = 1;
}
