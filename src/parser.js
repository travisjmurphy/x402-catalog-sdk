// Discovery-document and HTTP 402 quote parsing for x402-catalog-sdk. Zero dependencies, no I/O.

export const BASE_MAINNET = "eip155:8453";
export const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

const V1_NETWORKS = Object.freeze({
  base: "eip155:8453",
  "base-mainnet": "eip155:8453",
  "base-sepolia": "eip155:84532",
  ethereum: "eip155:1",
  polygon: "eip155:137",
  arbitrum: "eip155:42161",
  "arbitrum-one": "eip155:42161",
  optimism: "eip155:10",
  avalanche: "eip155:43114",
  solana: "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp",
  "solana-devnet": "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1",
});

export function normalizeNetwork(net) {
  if (typeof net !== "string") return null;
  const t = net.trim();
  if (!t) return null;
  if (!t.includes(":") && V1_NETWORKS[t.toLowerCase()]) return V1_NETWORKS[t.toLowerCase()];
  const m = /^([a-z0-9]{3,8}):([a-zA-Z0-9_-]{1,64})$/.exec(t);
  if (m) return m[1].toLowerCase() === "eip155" ? `eip155:${m[2]}` : `${m[1].toLowerCase()}:${m[2]}`;
  return t;
}

export function isEvmAddress(a) {
  return typeof a === "string" && /^0x[0-9a-fA-F]{40}$/.test(a);
}

export function sameAddress(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.startsWith("0x") && b.startsWith("0x")) return a.toLowerCase() === b.toLowerCase();
  return a === b;
}

export function headerLookup(headers, name) {
  if (!headers) return null;
  const want = name.toLowerCase();
  if (typeof headers.get === "function") {
    const v = headers.get(name);
    return v === undefined ? null : v;
  }
  for (const k of Object.keys(headers)) {
    if (k.toLowerCase() === want) {
      const v = headers[k];
      return Array.isArray(v) ? v.join(", ") : v == null ? null : String(v);
    }
  }
  return null;
}

function tryJson(text) {
  try { return JSON.parse(text); } catch { return undefined; }
}

function base64ToUtf8(text) {
  const t = String(text).trim().replace(/\s+/g, "");
  if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(t) || t.length < 4) return undefined;
  try {
    const std = t.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(std + "=".repeat((4 - (std.length % 4)) % 4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch { return undefined; }
}

/** Decode raw JSON, base64 JSON, or base64url JSON. */
export function decodeHeaderValue(input) {
  if (input == null) return null;
  if (typeof input === "object") return { value: input, encoding: "object" };
  const t = String(input).trim();
  if (!t) return null;
  if (t.startsWith("{") || t.startsWith("[")) {
    const j = tryJson(t);
    return j === undefined ? null : { value: j, encoding: "json" };
  }
  const decoded = base64ToUtf8(t);
  if (decoded === undefined) return null;
  const j = tryJson(decoded.trim());
  if (j === undefined) return null;
  return { value: j, encoding: /[-_]/.test(t) ? "base64url" : "base64" };
}

function atomicString(v) {
  if (typeof v === "bigint") return v >= 0n ? v.toString() : null;
  if (typeof v === "number" && Number.isSafeInteger(v) && v >= 0) return String(v);
  if (typeof v === "string" && /^[0-9]+$/.test(v.trim())) return v.trim().replace(/^0+(?=\d)/, "");
  return null;
}

/** Exact USD string (6-decimal USDC) from an atomic micro-USDC amount, via BigInt. */
export function formatUsd(atomic) {
  const s = atomicString(atomic);
  if (s === null) return null;
  const n = BigInt(s);
  const whole = n / 1000000n;
  const frac = (n % 1000000n).toString().padStart(6, "0").replace(/0+$/, "");
  return frac ? `${whole}.${frac}` : whole.toString();
}

/** Convert a decimal USD string such as "0.030000" to atomic micro-USDC. */
export function usdToAtomic(usd) {
  if (typeof usd === "number" && Number.isFinite(usd) && usd >= 0) usd = usd.toFixed(6);
  if (typeof usd !== "string") return null;
  const m = /^\$?([0-9]+)(?:\.([0-9]{1,6}))?$/.exec(usd.trim());
  if (!m) return null;
  const frac = (m[2] || "").padEnd(6, "0");
  return (BigInt(m[1]) * 1000000n + BigInt(frac)).toString();
}

function normalizeOption(raw, index) {
  const o = raw && typeof raw === "object" ? raw : {};
  const amountRaw = o.amount ?? o.maxAmountRequired ?? null;
  const amount = amountRaw === null ? null : atomicString(amountRaw);
  return {
    index,
    scheme: typeof o.scheme === "string" ? o.scheme : null,
    network: normalizeNetwork(typeof o.network === "string" ? o.network : null),
    asset: typeof o.asset === "string" ? o.asset : null,
    payTo: typeof o.payTo === "string" ? o.payTo : null,
    amount,
    priceUsd: amount !== null ? formatUsd(amount) : null,
  };
}

function parseDoc(value, source) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  let acceptsRaw = Array.isArray(value.accepts) ? value.accepts : null;
  if (!acceptsRaw && (value.payTo || value.network)) acceptsRaw = [value];
  if (!acceptsRaw || !acceptsRaw.length) return null;
  return {
    source,
    version: Number.isInteger(value.x402Version) ? value.x402Version : null,
    accepts: acceptsRaw.map((o, i) => normalizeOption(o, i)),
  };
}

/**
 * Parse an unpaid HTTP 402 response.
 * Order: PAYMENT-REQUIRED header (v2), X-PAYMENT-REQUIRED header, JSON body (v1).
 */
export function parsePaymentRequired({ headers, body } = {}) {
  const candidates = [];
  const h2 = headerLookup(headers, "payment-required");
  const h1 = headerLookup(headers, "x-payment-required");
  if (h2) candidates.push({ source: "header:PAYMENT-REQUIRED", raw: h2, header: true });
  if (h1) candidates.push({ source: "header:X-PAYMENT-REQUIRED", raw: h1, header: true });
  if (body) {
    const j = typeof body === "string" ? tryJson(body.trim()) : body;
    if (j && typeof j === "object") candidates.push({ source: "body", raw: j, header: false });
  }
  const errors = [];
  for (const c of candidates) {
    let value = c.raw;
    if (c.header) {
      const d = decodeHeaderValue(c.raw);
      if (!d) { errors.push(`${c.source}: undecodable header`); continue; }
      value = d.value;
    }
    const p = parseDoc(value, c.source);
    if (p) return { ok: true, ...p, errors };
    errors.push(`${c.source}: no accepts[] payment options`);
  }
  return { ok: false, source: null, version: null, accepts: [], errors: errors.length ? errors : ["no x402 payment requirements found"] };
}

export function selectOption(accepts, preferredNetwork = BASE_MAINNET) {
  if (!Array.isArray(accepts) || !accepts.length) return null;
  const want = normalizeNetwork(preferredNetwork);
  return accepts.find((o) => o.network === want) || accepts[0];
}

const HTTP_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);

/** Split a URL into origin + path (query dropped). Relative paths resolve against baseOrigin. */
export function splitUrl(raw, baseOrigin) {
  if (typeof raw !== "string" || !raw.trim()) return null;
  try {
    const u = new URL(raw.trim(), baseOrigin || undefined);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return { origin: u.origin, path: u.pathname || "/", url: u.origin + (u.pathname || "/") };
  } catch { return null; }
}

function routeFromResource(item, baseOrigin, source) {
  if (typeof item === "string") {
    const s = splitUrl(item, baseOrigin);
    return s ? { ...s, method: "GET", source } : null;
  }
  if (!item || typeof item !== "object") return null;
  const target = item.url || item.resource || item.path || item.endpoint;
  const targetStr = typeof target === "object" && target ? (target.url || target.path) : target;
  const s = splitUrl(targetStr, baseOrigin);
  if (!s) return null;
  const methodRaw = typeof item.method === "string" ? item.method.toUpperCase() : "GET";
  const route = {
    ...s,
    method: HTTP_METHODS.has(methodRaw) ? methodRaw : "GET",
    source,
    summary: typeof item.summary === "string" ? item.summary : typeof item.name === "string" ? item.name : null,
    description: typeof item.description === "string" ? item.description : null,
  };
  const accepts = Array.isArray(item.accepts) ? item.accepts : null;
  if (accepts && accepts.length) route.declared = selectOption(accepts.map((o, i) => normalizeOption(o, i)));
  if (item.inputSchema && typeof item.inputSchema === "object") route.inputSchema = item.inputSchema;
  return route;
}

/**
 * Parse /.well-known/x402.json or /.well-known/x402.
 * Accepts { resources: [...] }, { items: [...] }, { routes: [...] }, or a bare array.
 */
export function parseWellKnownX402(doc, baseOrigin) {
  const routes = [];
  const list = Array.isArray(doc) ? doc
    : doc && typeof doc === "object"
      ? [doc.resources, doc.items, doc.routes, doc.endpoints].find(Array.isArray) || []
      : [];
  for (const item of list) {
    const r = routeFromResource(item, baseOrigin, "well-known-x402");
    if (r) routes.push(r);
  }
  return routes;
}

function schemaFromParams(op) {
  const props = {};
  const required = [];
  for (const p of Array.isArray(op.parameters) ? op.parameters : []) {
    if (!p || typeof p.name !== "string") continue;
    props[p.name] = { ...(p.schema && typeof p.schema === "object" ? p.schema : { type: "string" }) };
    if (p.description && !props[p.name].description) props[p.name].description = p.description;
    if (p.required) required.push(p.name);
  }
  const bodySchema = op.requestBody?.content?.["application/json"]?.schema;
  if (bodySchema && typeof bodySchema === "object") {
    props.body = bodySchema;
    if (op.requestBody.required) required.push("body");
  }
  const schema = { type: "object", properties: props };
  if (required.length) schema.required = required;
  return schema;
}

function openapiPrice(op) {
  const info = op["x-payment-info"];
  const price = info && typeof info === "object" ? info.price : null;
  if (price && typeof price === "object" && price.amount !== undefined) {
    const atomic = usdToAtomic(price.amount);
    if (atomic !== null) return atomic;
  }
  if (typeof info === "string" || typeof info === "number") return usdToAtomic(info);
  const alt = op["x-402"] || op["x-x402"];
  if (alt && typeof alt === "object") {
    if (alt.amount !== undefined) return atomicString(alt.amount);
    if (alt.price !== undefined) return usdToAtomic(alt.price);
  }
  return null;
}

/** Parse /openapi.json into paid and free route hints. */
export function parseOpenApi(doc, baseOrigin) {
  const routes = [];
  if (!doc || typeof doc !== "object" || !doc.paths || typeof doc.paths !== "object") return { routes, title: null, description: null };
  for (const [p, ops] of Object.entries(doc.paths)) {
    if (!ops || typeof ops !== "object") continue;
    for (const [m, op] of Object.entries(ops)) {
      const method = m.toUpperCase();
      if (!HTTP_METHODS.has(method) || !op || typeof op !== "object") continue;
      const priceAtomic = openapiPrice(op);
      const explicitlyFree = Array.isArray(op.security) && op.security.length === 0 && priceAtomic === null;
      const s = splitUrl(p, baseOrigin);
      if (!s) continue;
      routes.push({
        ...s,
        method,
        source: "openapi",
        summary: typeof op.summary === "string" ? op.summary : null,
        description: typeof op.description === "string" ? op.description : null,
        priceAtomic,
        paid: priceAtomic !== null ? true : explicitlyFree ? false : null,
        inputSchema: schemaFromParams(op),
        templated: /\{[^}]+\}/.test(s.path),
      });
    }
  }
  const info = doc.info && typeof doc.info === "object" ? doc.info : {};
  return {
    routes,
    title: typeof info.title === "string" ? info.title : null,
    description: typeof info.description === "string" ? info.description : null,
  };
}

/** Parse /.well-known/mcp.json tool descriptors. */
export function parseMcpManifest(doc, baseOrigin) {
  const routes = [];
  if (!doc || typeof doc !== "object") return { routes, name: null };
  const tools = Array.isArray(doc) ? doc : Array.isArray(doc.tools) ? doc.tools : [];
  for (const t of tools) {
    if (!t || typeof t !== "object") continue;
    const meta = t._meta && typeof t._meta === "object" ? t._meta : {};
    const x = t.x402 || meta.x402 || t.annotations?.x402 || {};
    const target = x.url || x.resource || x.path || t.url || t.resource || meta.url || meta.resource;
    const s = splitUrl(typeof target === "string" ? target : null, baseOrigin);
    if (!s) continue;
    const methodRaw = String(x.method || t.method || "GET").toUpperCase();
    const route = {
      ...s,
      method: HTTP_METHODS.has(methodRaw) ? methodRaw : "GET",
      source: "well-known-mcp",
      summary: typeof t.title === "string" ? t.title : typeof t.name === "string" ? t.name : null,
      description: typeof t.description === "string" ? t.description : null,
      toolName: typeof t.name === "string" ? t.name : null,
    };
    if (t.inputSchema && typeof t.inputSchema === "object") route.inputSchema = t.inputSchema;
    const accepts = Array.isArray(x.accepts) ? x.accepts : null;
    if (accepts && accepts.length) route.declared = selectOption(accepts.map((o, i) => normalizeOption(o, i)));
    else if (x.price !== undefined || x.amount !== undefined) {
      const atomic = x.amount !== undefined ? atomicString(x.amount) : usdToAtomic(x.price);
      if (atomic !== null) route.priceAtomic = atomic;
    }
    routes.push(route);
  }
  return { routes, name: typeof doc.name === "string" ? doc.name : null };
}

const URL_RE = /https?:\/\/[^\s)<>"'`,]+/g;
const DISCOVERY_PATHS = new Set(["/openapi.json", "/llms.txt", "/.well-known/x402", "/.well-known/x402.json", "/.well-known/mcp.json", "/methodology", "/sample", "/feedback"]);

function cleanUrl(u) {
  return u.replace(/[.;:!?\]]+$/, "");
}

/**
 * Parse /llms.txt. Returns { title, description, routes }.
 * A URL counts as a paid route when its line is marked Paid, or when it follows "Full pack:"/"Full document:"/"Paid:".
 * Preview links, free lines, and discovery documents are skipped.
 */
export function parseLlmsTxt(text, baseOrigin) {
  const routes = [];
  const seen = new Set();
  let title = null;
  let description = null;
  if (typeof text !== "string") return { title, description, routes };
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    const h = /^#\s+(.+)$/.exec(line.trim());
    if (h && !title) { title = h[1].trim(); continue; }
    const q = /^>\s?(.+)$/.exec(line.trim());
    if (q && !description) { description = q[1].trim(); continue; }
    const matches = [...line.matchAll(URL_RE)];
    if (!matches.length) continue;
    const linePaid = /^\s*[-*]?\s*\**paid\b/i.test(line);
    const lineFree = /^\s*[-*]?\s*\**free\b/i.test(line);
    for (const m of matches) {
      const rawUrl = cleanUrl(m[0]);
      const s = splitUrl(rawUrl, baseOrigin);
      if (!s || (baseOrigin && s.origin !== baseOrigin)) continue;
      if (DISCOVERY_PATHS.has(s.path) || /\/preview\/?$/.test(s.path)) continue;
      const before = line.slice(Math.max(0, m.index - 40), m.index);
      const after = line.slice(m.index + m[0].length, m.index + m[0].length + 30);
      const markedPaid = /(?:full (?:pack|document|doc|text)|paid)\s*:?\s*(?:GET|POST|PUT|PATCH|DELETE)?\s*$/i.test(before);
      if (!(linePaid || markedPaid) || (lineFree && !markedPaid)) continue;
      const methodM = /\b(GET|POST|PUT|PATCH|DELETE)\s*$/i.exec(before.trimEnd() + " ");
      const method = methodM ? methodM[1].toUpperCase() : "GET";
      const priceM = /\(\$([0-9]+(?:\.[0-9]+)?)\)/.exec(after) || (linePaid ? /paid\s+\$([0-9]+(?:\.[0-9]+)?)/i.exec(line) : null);
      const key = method + " " + s.path;
      if (seen.has(key)) continue;
      seen.add(key);
      const route = { ...s, method, source: "llms.txt", paid: true };
      if (priceM) {
        const atomic = usdToAtomic(priceM[1]);
        if (atomic !== null) route.priceAtomic = atomic;
      }
      routes.push(route);
    }
  }
  return { title, description, routes };
}
