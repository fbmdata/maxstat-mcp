const API_ORIGIN = "https://maxstat.ru";

export async function fetchMaxstatJson(apiPath, { token = process.env.MAXSTAT_API_TOKEN, fetchImpl = globalThis.fetch } = {}) {
  if (typeof token !== "string" || !/^[\x21-\x7e]+$/.test(token)) {
    throw new Error("MAXSTAT_API_TOKEN must contain a nonempty token without whitespace or control characters.");
  }
  if (typeof apiPath !== "string" || !apiPath.startsWith("/api/") || /[\\\s#\u0000-\u001f\u007f]/u.test(apiPath)) {
    throw new Error("MaxStat API path must be a relative /api/ path.");
  }
  let url;
  let normalizedPath;
  try {
    url = new URL(apiPath, API_ORIGIN);
    const decodedPath = decodeURIComponent(url.pathname);
    if (/[\\\s?#\u0000-\u001f\u007f]/u.test(decodedPath)) throw new Error("Invalid path");
    normalizedPath = new URL(decodedPath, API_ORIGIN).pathname;
  } catch {
    throw new Error("MaxStat API path must be a relative /api/ path.");
  }
  if (url.origin !== API_ORIGIN || url.username || url.password || !normalizedPath.startsWith("/api/")) {
    throw new Error("MaxStat API path must stay within the production /api/ origin.");
  }
  let response;
  try {
    response = await fetchImpl(url.href, {
      method: "GET", redirect: "manual", credentials: "omit", signal: AbortSignal.timeout(20_000),
      headers: { Accept: "application/json", "X-API-Token": token },
    });
  } catch {
    throw new Error("MaxStat API request failed; no source data was accepted.");
  }
  if (response.redirected || !response.ok) {
    throw new Error(`MaxStat API returned HTTP ${response.status}; redirects and error responses are not accepted.`);
  }
  if (!/^application\/(?:[\w!#$&^.+-]+\+)?json\s*(?:;|$)/i.test(response.headers.get("content-type") ?? "")) {
    throw new Error("MaxStat API did not return JSON.");
  }
  try {
    return await response.json();
  } catch {
    throw new Error("MaxStat API returned invalid JSON.");
  }
}
