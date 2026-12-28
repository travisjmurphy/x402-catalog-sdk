// Unpaid ($0) x402 discovery crawler. Never sends payment headers and never follows redirects.
import {
  BASE_MAINNET,
  formatUsd,
  isEvmAddress,
  parseLlmsTxt,
  parseMcpManifest,
  parseOpenApi,
  parsePaymentRequired,
  parseWellKnownX402,
  sameAddress,
  selectOption,
  splitUrl,
} from "./parser.js";

export const SCHEMA_VERSION = "x402-catalog-sdk/catalog/1";
export const DEFAULT_TIMEOUT_MS = 10_000;
export const DEFAULT_MAX_PROBES = 5;
const MAX_BODY_BYTES = 4 * 1024 * 1024;

export const DISCOVERY_PATHS = Object.freeze({
  x402Json: "/.well-known/x402.json",
  x402Legacy: "/.well-known/x402",
  mcp: "/.well-known/mcp.json",
  openapi: "/openapi.json",
  llms: "/llms.txt",
});

/** Normalize an origin input (string or object) to { id, name, origin, probePath, description, expectedPayTo, maxProbes }. */
export function normalizeOriginInput(input, defaults = {}) {
  const obj = typeof input === "string" ? { baseUrl: input } : input && typeof input === "object" ? input : null;
  if (!obj) throw new Error("origin must be a URL string or an object with baseUrl");
  const raw = obj.baseUrl || obj.origin || obj.url;
  if (typeof raw !== "string") throw new Error("origin is missing baseUrl");
  let u;
  try { u = new URL(raw); } catch { throw new Error(`invalid origin URL: ${raw}`); }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error(`unsupported origin protocol: ${raw}`);
  const host = u.hostname;
  return {
    id: typeof obj.id === "string" && obj.id ? obj.id : host.replace(/\.workers\.dev$/, ""),
    name: typeof obj.name === "string" ? obj.name : null,
    origin: u.origin,
    probePath: typeof obj.probePath === "string" ? obj.probePath : null,
    description: typeof obj.description === "string" ? obj.description : null,
    expectedPayTo: typeof obj.expectedPayTo === "string" ? obj.expectedPayTo : defaults.expectedPayTo || null,
    expectedNetwork: typeof obj.expectedNetwork === "string" ? obj.expectedNetwork : defaults.expectedNetwork || null,
    maxProbes: Number.isInteger(obj.maxProbesPerOrigin) ? obj.maxProbesPerOrigin : Number.isInteger(obj.maxProbeRoutes) ? obj.maxProbeRoutes : null,
  };
}

/** Extract origin entries from a preset/config document. */
export function originsFromConfig(doc) {
  if (Array.isArray(doc)) return doc;
  if (doc && typeof doc === "object") {
    for (const k of ["origins", "endpoints", "catalog"]) if (Array.isArray(doc[k])) return doc[k];
  }
  throw new Error("config must be an array or contain origins[] / endpoints[]");
}

async function readLimited(res) {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => {});
      break;
    }
    chunks.push(value);
  }
  const buf = new Uint8Array(chunks.reduce((n, c) => n + c.byteLength, 0));
  let off = 0;
  for (const c of chunks) { buf.set(c, off); off += c.byteLength; }
  return new TextDecoder("utf-8").decode(buf);
}

/**
 * One unpaid request with a strict timeout and redirect refusal.
 * Returns { ok, status, headers, body, error, redirected, latencyMs }.
 */
export async function fetchUnpaid(url, { method = "GET", timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = globalThis.fetch, accept } = {}) {
  const started = Date.now();
  try {
    const res = await fetchImpl(url, {
      method,
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { accept: accept || "*/*", "user-agent": "x402-catalog-sdk/0.1 (+unpaid discovery)" },
    });
    const status = res.status;
    const redirected = (status >= 300 && status < 400) || res.type === "opaqueredirect";
    const body = redirected ? "" : await readLimited(res);
    if (redirected && res.body) await res.body.cancel().catch(() => {});
    return {
      ok: !redirected && status >= 200 && status < 300,
      status,
      headers: res.headers,
      body,
      redirected,
      location: redirected ? res.headers.get("location") : null,
      error: redirected ? `redirect refused (HTTP ${status || "opaque"})` : null,
      latencyMs: Date.now() - started,
    };
  } catch (err) {
    const name = err && err.name;
    const msg = name === "TimeoutError" || name === "AbortError" ? `timeout after ${timeoutMs}ms` : String(err && err.cause && err.cause.code ? err.cause.code : err && err.message ? err.message : err);
    return { ok: false, status: 0, headers: null, body: "", redirected: false, location: null, error: msg, latencyMs: Date.now() - started };
  }
}

function parseJsonBody(r) {
  if (!r.ok) return { doc: undefined, error: r.error || `HTTP ${r.status}` };
  try { return { doc: JSON.parse(r.body), error: null }; } catch { return { doc: undefined, error: "malformed JSON" }; }
}

function discoveryRecord(path, r, extra = {}) {
  return { path, status: r.status, ok: r.ok && !extra.error, redirected: r.redirected, error: extra.error ?? r.error ?? (r.ok ? null : `HTTP ${r.status}`), latencyMs: r.latencyMs, ...extra.more };
}

/** Fetch the four discovery documents (five requests when x402.json is absent) for one origin. */
export async function fetchDiscovery(origin, opts = {}) {
  const get = (p, accept) => fetchUnpaid(origin + p, { ...opts, accept });
  const [x402Json, mcp, openapi, llms] = await Promise.all([
    get(DISCOVERY_PATHS.x402Json, "application/json"),
    get(DISCOVERY_PATHS.mcp, "application/json"),
    get(DISCOVERY_PATHS.openapi, "application/json"),
    get(DISCOVERY_PATHS.llms, "text/plain"),
  ]);
  let x402 = x402Json;
  let x402Path = DISCOVERY_PATHS.x402Json;
  let x402Parsed = parseJsonBody(x402Json);
  const fallbackNeeded = !x402Json.ok || x402Parsed.error;
  let legacy = null;
  if (fallbackNeeded && !x402Json.redirected) {
    legacy = await get(DISCOVERY_PATHS.x402Legacy, "application/json");
    const legacyParsed = parseJsonBody(legacy);
    if (!legacyParsed.error) {
      x402 = legacy;
      x402Path = DISCOVERY_PATHS.x402Legacy;
      x402Parsed = legacyParsed;
    }
  }
  const mcpParsed = parseJsonBody(mcp);
  const oaParsed = parseJsonBody(openapi);
  const llmsOk = llms.ok && llms.body.trim().length > 0;
  return {
    docs: {
      x402: x402Parsed.error ? null : x402Parsed.doc,
      mcp: mcpParsed.error ? null : mcpParsed.doc,
      openapi: oaParsed.error ? null : oaParsed.doc,
      llms: llmsOk ? llms.body : null,
    },
    discovery: {
      x402: { ...discoveryRecord(x402Path, x402, { error: x402Parsed.error }), fallbackUsed: x402Path === DISCOVERY_PATHS.x402Legacy, primaryStatus: x402Json.status },
      mcp: discoveryRecord(DISCOVERY_PATHS.mcp, mcp, { error: mcpParsed.error }),
      openapi: discoveryRecord(DISCOVERY_PATHS.openapi, openapi, { error: oaParsed.error }),
      llms: discoveryRecord(DISCOVERY_PATHS.llms, llms, { error: llmsOk ? null : llms.error || (llms.ok ? "empty body" : `HTTP ${llms.status}`) }),
    },
  };
}

function schemaScore(schema) {
  if (!schema || typeof schema !== "object") return 0;
  const props = schema.properties && typeof schema.properties === "object" ? Object.keys(schema.properties).length : 0;
  return 1 + props;
}

function keyOf(method, path) {
  return `${method} ${path}`;
}

function addSource(route, source) {
  if (!route.sources.includes(source)) route.sources.push(source);
}

function mergeRoute(map, r, originInfo) {
  if (r.origin !== originInfo.origin) return null; // ignore cross-origin resources
  const key = keyOf(r.method, r.path);
  let route = map.get(key);
  if (!route) {
    route = {
      id: `${originInfo.id}:${r.method}:${r.path}`,
      origin: originInfo.origin,
      originId: originInfo.id,
      method: r.method,
      path: r.path,
      url: originInfo.origin + r.path,
      summary: null,
      description: null,
      priceAtomic: null,
      priceUsd: null,
      declaredPriceAtomic: null,
      network: null,
      asset: null,
      payTo: null,
      inputSchema: null,
      sources: [],
      probed: false,
      probe: null,
      paid: null,
      templated: /\{[^}]+\}/.test(r.path),
      flags: [],
    };
    map.set(key, route);
  }
  addSource(route, r.source);
  if (!route.summary && r.summary) route.summary = r.summary;
  if (!route.description && r.description) route.description = r.description;
  if (r.inputSchema && schemaScore(r.inputSchema) > schemaScore(route.inputSchema)) route.inputSchema = r.inputSchema;
  if (r.paid === true) route.paid = true;
  else if (r.paid === false && route.paid === null) route.paid = false;
  if (r.source === "well-known-x402") route.paid = true;
  const declaredAmount = r.priceAtomic ?? r.declared?.amount ?? null;
  if (declaredAmount !== null && route.declaredPriceAtomic === null) route.declaredPriceAtomic = declaredAmount;
  if (r.declared) {
    route.declared = route.declared || r.declared;
  }
  return route;
}

/** Probe one route unpaid and extract its live 402 quote. */
export async function probeRoute(route, opts = {}) {
  const method = route.method === "HEAD" ? "GET" : route.method;
  const init = { ...opts, method };
  const r = await fetchUnpaid(route.url, init);
  const result = { status: r.status, latencyMs: r.latencyMs, is402: r.status === 402, redirected: r.redirected, error: r.error, quote: null, quoteSource: null, x402Version: null };
  if (r.status === 402) {
    const parsed = parsePaymentRequired({ headers: r.headers, body: r.body });
    if (parsed.ok) {
      const opt = selectOption(parsed.accepts, opts.preferredNetwork || BASE_MAINNET);
      result.quote = { payTo: opt.payTo, network: opt.network, asset: opt.asset, amount: opt.amount, scheme: opt.scheme, options: parsed.accepts.length };
      result.quoteSource = parsed.source;
      result.x402Version = parsed.version;
    } else {
      result.error = parsed.errors.join("; ");
    }
  } else if (!result.error && r.status !== 402) {
    result.error = `expected HTTP 402, got ${r.status}`;
  }
  return result;
}

function denylistSet(list) {
  return new Set((Array.isArray(list) ? list : []).filter((a) => typeof a === "string").map((a) => a.trim().toLowerCase()).filter(Boolean));
}

function applyFlags(route, ctx) {
  const flags = route.flags;
  const add = (f) => { if (!flags.includes(f)) flags.push(f); };
  if (route.probed && route.probe && !route.probe.is402) add(route.probe.redirected ? "PROBE_REDIRECT_REFUSED" : "PROBE_NOT_402");
  if (route.probed && route.probe?.is402 && !route.probe.quote) add("QUOTE_UNPARSEABLE");
  if (route.payTo) {
    const evm = !route.network || route.network.startsWith("eip155:");
    if (evm && !isEvmAddress(route.payTo)) add("MALFORMED_PAYTO");
    if (ctx.denylist.has(route.payTo.toLowerCase())) add("DENYLISTED_PAYTO");
    if (ctx.expectedPayTo && !sameAddress(route.payTo, ctx.expectedPayTo)) add("PAYTO_MISMATCH");
  } else if (route.probed && route.probe?.quote) {
    add("MISSING_PAYTO");
  }
  if (route.network && ctx.expectedNetwork && route.network !== ctx.expectedNetwork) add("NETWORK_MISMATCH");
  if (route.probed && route.probe?.quote && route.declaredPriceAtomic !== null && route.probe.quote.amount !== null && route.declaredPriceAtomic !== route.probe.quote.amount) add("PRICE_MISMATCH");
  if (!route.probed) add("NOT_PROBED");
}

export const BLOCKING_FLAGS = Object.freeze(["DENYLISTED_PAYTO", "MALFORMED_PAYTO", "MISSING_PAYTO"]);

export function isFlaggedRoute(route) {
  return route.flags.some((f) => BLOCKING_FLAGS.includes(f));
}

/** Crawl one origin: discovery documents, route normalization, bounded unpaid probes. */
export async function crawlOrigin(input, options = {}) {
  const defaults = { expectedPayTo: options.expectedPayTo, expectedNetwork: options.expectedNetwork };
  const info = normalizeOriginInput(input, defaults);
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const fetchOpts = { timeoutMs, fetchImpl: options.fetchImpl };
  const maxProbes = Math.max(0, info.maxProbes ?? options.maxProbesPerOrigin ?? DEFAULT_MAX_PROBES);
  const started = Date.now();
  const { docs, discovery } = await fetchDiscovery(info.origin, fetchOpts);

  const map = new Map();
  if (docs.x402) for (const r of parseWellKnownX402(docs.x402, info.origin)) mergeRoute(map, r, info);
  const mcp = docs.mcp ? parseMcpManifest(docs.mcp, info.origin) : { routes: [], name: null };
  for (const r of mcp.routes) mergeRoute(map, r, info);
  const oa = docs.openapi ? parseOpenApi(docs.openapi, info.origin) : { routes: [], title: null, description: null };
  for (const r of oa.routes) mergeRoute(map, r, info);
  const llms = docs.llms ? parseLlmsTxt(docs.llms, info.origin) : { routes: [], title: null, description: null };
  for (const r of llms.routes) mergeRoute(map, r, info);

  if (info.probePath) {
    const s = splitUrl(info.probePath, info.origin);
    if (s) {
      const existing = map.get(keyOf("GET", s.path)) || [...map.values()].find((x) => x.path === s.path);
      if (!existing) mergeRoute(map, { ...s, method: "GET", source: "preset" }, info);
    }
  }

  // Drop routes that every source marks free and that no paid source lists.
  let routes = [...map.values()].filter((r) => r.paid !== false || r.sources.includes("well-known-x402"));

  // Probe order: preset probePath first, then routes listed in the x402 manifest, then the rest.
  const rank = (r) => (info.probePath && splitUrl(info.probePath, info.origin)?.path === r.path ? 0 : r.sources.includes("well-known-x402") ? 1 : 2);
  const probeCandidates = routes.filter((r) => !r.templated).sort((a, b) => rank(a) - rank(b) || a.path.localeCompare(b.path));
  const toProbe = options.probe === false ? [] : probeCandidates.slice(0, maxProbes);
  await Promise.all(toProbe.map(async (route) => {
    const probe = await probeRoute(route, { ...fetchOpts, preferredNetwork: info.expectedNetwork || BASE_MAINNET });
    route.probed = true;
    route.probe = probe;
    addSource(route, "probe-402");
    if (probe.quote) {
      route.payTo = probe.quote.payTo;
      route.network = probe.quote.network;
      route.asset = probe.quote.asset;
      if (probe.quote.amount !== null) route.priceAtomic = probe.quote.amount;
      route.paid = true;
    }
    if (probe.is402) route.paid = true;
  }));

  // Origin-level payment identity from successful probes (only if consistent).
  const quoted = routes.filter((r) => r.probe?.quote);
  const uniq = (vals) => [...new Set(vals.filter((v) => typeof v === "string" && v))];
  const payTos = uniq(quoted.map((r) => r.payTo?.toLowerCase()));
  const networks = uniq(quoted.map((r) => r.network));
  const assets = uniq(quoted.map((r) => r.asset?.toLowerCase()));
  const originPayTo = payTos.length === 1 ? quoted.find((r) => r.payTo).payTo : null;
  const originNetwork = networks.length === 1 ? networks[0] : null;
  const originAsset = assets.length === 1 ? quoted.find((r) => r.asset).asset : null;

  for (const r of routes) {
    if (r.priceAtomic === null && r.declaredPriceAtomic !== null) r.priceAtomic = r.declaredPriceAtomic;
    if (!r.probed || !r.probe?.quote) {
      if (!r.payTo && originPayTo) { r.payTo = originPayTo; r.payToInherited = true; }
      if (!r.network && originNetwork) r.network = originNetwork;
      if (!r.asset && originAsset) r.asset = originAsset;
      if (!r.payTo && r.declared?.payTo) r.payTo = r.declared.payTo;
      if (!r.network && r.declared?.network) r.network = r.declared.network;
      if (!r.asset && r.declared?.asset) r.asset = r.declared.asset;
    }
    r.priceUsd = r.priceAtomic !== null ? formatUsd(r.priceAtomic) : null;
  }

  // A route that answered something other than 402 and is not listed as paid anywhere is dropped as free.
  routes = routes.filter((r) => !(r.probed && r.probe && !r.probe.is402 && r.probe.status >= 200 && r.probe.status < 300 && !r.sources.includes("well-known-x402") && r.declaredPriceAtomic === null));

  const denylist = denylistSet(options.denylist);
  const ctx = { denylist, expectedPayTo: info.expectedPayTo, expectedNetwork: info.expectedNetwork };
  for (const r of routes) {
    applyFlags(r, ctx);
    r.flagged = isFlaggedRoute(r);
  }
  routes.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));

  const discoveryFound = Object.values(discovery).filter((d) => d.ok).length;
  const errors = [];
  for (const [k, d] of Object.entries(discovery)) if (!d.ok) errors.push(`${d.path}: ${d.error}`);
  const reachable = discoveryFound > 0 || routes.some((r) => r.probed && r.probe && r.probe.status > 0);

  return {
    id: info.id,
    name: info.name || oa.title || llms.title || mcp.name || info.id,
    origin: info.origin,
    description: info.description || llms.description || oa.description || null,
    reachable,
    expectedPayTo: info.expectedPayTo,
    payTo: originPayTo,
    payToConsistent: payTos.length <= 1,
    observedPayTos: payTos,
    network: originNetwork,
    asset: originAsset,
    discovery,
    discoveryFound,
    routeCount: routes.length,
    probedCount: routes.filter((r) => r.probed).length,
    quotedCount: quoted.length,
    maxProbes,
    errors,
    latencyMs: Date.now() - started,
    routes,
  };
}

function summarize(origins, routes, flaggedRoutes) {
  const payees = {};
  for (const r of routes) if (r.payTo) payees[r.payTo] = (payees[r.payTo] || 0) + 1;
  return {
    origins: origins.length,
    originsReachable: origins.filter((o) => o.reachable).length,
    routes: routes.length,
    routesProbed: routes.filter((r) => r.probed).length,
    routesQuoted: routes.filter((r) => r.probe?.quote).length,
    flaggedRoutes: flaggedRoutes.length,
    denylistedRoutes: routes.filter((r) => r.flags.includes("DENYLISTED_PAYTO")).length,
    payees,
    paid: false,
    spendUsd: "0",
  };
}

/**
 * Crawl many origins in parallel and return a normalized catalog.
 * options: { timeoutMs, maxProbesPerOrigin, denylist, excludeDenylisted, expectedPayTo, expectedNetwork, fetchImpl, probe, concurrency }
 */
export async function crawl(origins, options = {}) {
  const list = originsFromConfig(origins);
  const limit = Math.max(1, options.concurrency ?? 8);
  const results = new Array(list.length);
  let next = 0;
  async function worker() {
    while (next < list.length) {
      const i = next++;
      try {
        results[i] = await crawlOrigin(list[i], options);
      } catch (err) {
        const raw = typeof list[i] === "string" ? list[i] : list[i]?.baseUrl || list[i]?.origin || String(i);
        results[i] = { id: String(raw), name: String(raw), origin: String(raw), reachable: false, discovery: {}, discoveryFound: 0, routeCount: 0, probedCount: 0, quotedCount: 0, errors: [String(err?.message || err)], routes: [], observedPayTos: [] };
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, list.length) }, worker));

  let routes = results.flatMap((o) => o.routes);
  if (options.excludeDenylisted) routes = routes.filter((r) => !isFlaggedRoute(r));
  const flaggedRoutes = results.flatMap((o) => o.routes).filter((r) => isFlaggedRoute(r)).map((r) => ({ id: r.id, origin: r.origin, method: r.method, path: r.path, payTo: r.payTo, flags: r.flags.filter((f) => BLOCKING_FLAGS.includes(f)) }));
  const cleanOrigins = results.map(({ routes: _r, ...rest }) => rest);
  return {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    generator: "x402-catalog-sdk",
    options: {
      timeoutMs: options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
      maxProbesPerOrigin: options.maxProbesPerOrigin ?? DEFAULT_MAX_PROBES,
      denylist: [...denylistSet(options.denylist)],
      excludeDenylisted: Boolean(options.excludeDenylisted),
    },
    summary: summarize(results, routes, flaggedRoutes),
    origins: cleanOrigins,
    routes,
    flaggedRoutes,
  };
}
