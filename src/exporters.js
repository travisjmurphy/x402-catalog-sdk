// Four-format catalog exporters: catalog.json, llms.txt, CATALOG.md, mcp-config.json.
import { BLOCKING_FLAGS } from "./crawler.js";

function flagged(route) {
  return Array.isArray(route.flags) && route.flags.some((f) => BLOCKING_FLAGS.includes(f));
}

function priceNumber(route) {
  if (route.priceAtomic === null || route.priceAtomic === undefined) return null;
  try { return BigInt(route.priceAtomic); } catch { return null; }
}

function byOriginThenPrice(a, b) {
  const o = String(a.origin).localeCompare(String(b.origin));
  if (o) return o;
  const pa = priceNumber(a);
  const pb = priceNumber(b);
  if (pa === null && pb !== null) return 1;
  if (pb === null && pa !== null) return -1;
  if (pa !== null && pb !== null && pa !== pb) return pa < pb ? -1 : 1;
  return String(a.path).localeCompare(String(b.path)) || String(a.method).localeCompare(String(b.method));
}

function usd(route) {
  return route.priceUsd !== null && route.priceUsd !== undefined ? `$${route.priceUsd}` : "unknown";
}

function mdCell(v) {
  return String(v ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function oneLine(v) {
  return String(v ?? "").replace(/\s+/g, " ").trim();
}

/** Complete machine-readable catalog index. */
export function exportCatalogJson(catalog) {
  const routes = [...(catalog.routes || [])].sort(byOriginThenPrice);
  const doc = {
    schemaVersion: catalog.schemaVersion || "x402-catalog-sdk/catalog/1",
    generatedAt: catalog.generatedAt || new Date().toISOString(),
    generator: catalog.generator || "x402-catalog-sdk",
    options: catalog.options || {},
    summary: catalog.summary || {},
    origins: catalog.origins || [],
    routes,
    flaggedRoutes: catalog.flaggedRoutes || [],
  };
  return JSON.stringify(doc, null, 2) + "\n";
}

/** Concise LLM-agent-ready directory summary. */
export function exportLlmsTxt(catalog) {
  const origins = catalog.origins || [];
  const routes = [...(catalog.routes || [])].sort(byOriginThenPrice);
  const s = catalog.summary || {};
  const out = [];
  out.push("# x402 Catalog");
  out.push("");
  out.push(`> Unpaid ($0) discovery snapshot generated ${catalog.generatedAt || ""} by x402-catalog-sdk. ${s.origins ?? origins.length} origins, ${routes.length} routes. Prices are per call in USDC. Always read the live HTTP 402 quote before paying.`);
  out.push("");
  for (const o of origins) {
    const own = routes.filter((r) => r.origin === o.origin);
    out.push(`## ${o.name || o.id} (${o.origin})`);
    out.push("");
    if (o.description) { out.push(oneLine(o.description)); out.push(""); }
    out.push(`- payTo: ${o.payTo || "unknown"}`);
    out.push(`- network: ${o.network || "unknown"}`);
    if (o.asset) out.push(`- asset: ${o.asset}`);
    const links = [];
    for (const [k, d] of Object.entries(o.discovery || {})) if (d && d.ok) links.push(o.origin + d.path);
    if (links.length) out.push(`- discovery: ${links.join(", ")}`);
    out.push("");
    if (!own.length) out.push("- (no paid routes discovered)");
    for (const r of own) {
      const flags = r.flags && r.flags.filter((f) => f !== "NOT_PROBED");
      const flagText = flags && flags.length ? ` [flags: ${flags.join(", ")}]` : "";
      const summary = r.summary ? `: ${oneLine(r.summary)}` : "";
      out.push(`- ${r.method} ${r.url} — ${usd(r)} USDC${r.network ? ` on ${r.network}` : ""}${summary}${flagText}`);
    }
    out.push("");
  }
  return out.join("\n").replace(/\n+$/, "\n");
}

/** Markdown API reference grouped by origin, routes sorted by price. */
export function exportCatalogMarkdown(catalog) {
  const origins = catalog.origins || [];
  const routes = [...(catalog.routes || [])].sort(byOriginThenPrice);
  const s = catalog.summary || {};
  const out = [];
  out.push("# x402 Catalog");
  out.push("");
  out.push(`Generated ${catalog.generatedAt || ""} by x402-catalog-sdk from unpaid ($0) discovery requests.`);
  out.push("");
  out.push(`- Origins: ${s.origins ?? origins.length} (${s.originsReachable ?? "?"} reachable)`);
  out.push(`- Routes: ${routes.length}`);
  out.push(`- Routes probed (unpaid 402): ${s.routesProbed ?? "?"}`);
  out.push(`- Live quotes extracted: ${s.routesQuoted ?? "?"}`);
  out.push(`- Flagged routes (denylisted or malformed payTo): ${(catalog.flaggedRoutes || []).length}`);
  out.push("");
  out.push("| Origin | Routes | payTo | Network | Discovery docs |");
  out.push("|---|---:|---|---|---:|");
  for (const o of origins) {
    out.push(`| [${mdCell(o.name || o.id)}](${o.origin}) | ${routes.filter((r) => r.origin === o.origin).length} | ${mdCell(o.payTo || "unknown")} | ${mdCell(o.network || "unknown")} | ${o.discoveryFound ?? 0}/4 |`);
  }
  out.push("");
  for (const o of origins) {
    const own = routes.filter((r) => r.origin === o.origin);
    out.push(`## ${o.name || o.id}`);
    out.push("");
    out.push(`- Origin: ${o.origin}`);
    if (o.description) out.push(`- About: ${oneLine(o.description)}`);
    out.push(`- payTo: ${o.payTo || "unknown"}${o.payToConsistent === false ? " (inconsistent across probes)" : ""}`);
    out.push(`- Network: ${o.network || "unknown"}`);
    if (o.asset) out.push(`- Asset: ${o.asset}`);
    out.push("");
    out.push("| Route | Method | Price | Atomic | Network | payTo | Probed | Flags |");
    out.push("|---|---|---:|---:|---|---|---|---|");
    for (const r of own) {
      const flags = (r.flags || []).join(", ");
      out.push(`| ${mdCell(r.path)}${r.summary ? `<br>${mdCell(oneLine(r.summary))}` : ""} | ${r.method} | ${usd(r)} | ${r.priceAtomic ?? ""} | ${mdCell(r.network || "")} | ${mdCell(r.payTo || "")} | ${r.probed ? (r.probe?.quote ? "402 quote" : `HTTP ${r.probe?.status ?? "?"}`) : "no"} | ${mdCell(flags)} |`);
    }
    if (!own.length) out.push("| (none) | | | | | | | |");
    out.push("");
  }
  if ((catalog.flaggedRoutes || []).length) {
    out.push("## Flagged routes");
    out.push("");
    for (const f of catalog.flaggedRoutes) out.push(`- ${f.method} ${f.origin}${f.path} — payTo ${f.payTo || "missing"} — ${(f.flags || []).join(", ")}`);
    out.push("");
  }
  return out.join("\n").replace(/\n+$/, "\n");
}

/**
 * Cursor / Claude Desktop MCP configuration wired to x402-mcp-proxy.
 * Origins with any denylisted, malformed, or missing payTo are excluded.
 * The proxy preset (endpoints[]) is embedded under "x402ProxyPreset"; save it and pass it with --preset <file>.
 */
export function exportMcpConfig(catalog, options = {}) {
  const origins = catalog.origins || [];
  const routes = catalog.routes || [];
  const excluded = [];
  const included = [];
  for (const o of origins) {
    const own = routes.filter((r) => r.origin === o.origin);
    const bad = own.some(flagged) || (o.observedPayTos || []).some((p) => (catalog.options?.denylist || []).includes(String(p).toLowerCase()));
    if (bad || o.reachable === false) excluded.push({ id: o.id, origin: o.origin, reason: bad ? "flagged payTo (denylisted, malformed, or missing)" : "unreachable" });
    else included.push(o);
  }
  const endpoints = included.map((o) => {
    const own = routes.filter((r) => r.origin === o.origin && !flagged(r));
    const probe = own.find((r) => r.probed && r.probe?.quote) || own[0];
    const ep = { id: o.id, name: o.name || o.id, baseUrl: o.origin };
    if (probe) ep.probePath = probe.path;
    if (o.description) ep.description = oneLine(o.description).slice(0, 300);
    return ep;
  });
  const serverName = options.serverName || "x402-mcp-proxy";
  const command = options.command || "npx";
  const args = command === "npx" ? ["-y", "x402-mcp-proxy", "serve"] : ["serve"];
  if (options.preset) args.push("--preset", options.preset);
  else args.push("--preset", options.presetPath || "./x402-proxy-preset.json");
  args.push("--dry-run");
  const doc = {
    mcpServers: {
      [serverName]: { command, args },
    },
    x402ProxyPreset: {
      schema: "x402-mcp-proxy/preset/1",
      name: options.presetName || "x402-catalog",
      description: "Generated by x402-catalog-sdk. Save x402ProxyPreset to the --preset file. dry-run keeps the proxy from paying.",
      endpoints,
    },
    excludedOrigins: excluded,
  };
  if (options.preset) {
    doc.x402ProxyPreset.note = `Server args use the bundled proxy preset "${options.preset}".`;
  }
  return JSON.stringify(doc, null, 2) + "\n";
}

export const EXPORTERS = Object.freeze({
  json: { file: "catalog.json", fn: exportCatalogJson },
  llms: { file: "llms.txt", fn: exportLlmsTxt },
  md: { file: "CATALOG.md", fn: exportCatalogMarkdown },
  mcp: { file: "mcp-config.json", fn: exportMcpConfig },
});

export function normalizeFormats(formats) {
  if (!formats || formats === "all") return ["json", "llms", "md", "mcp"];
  const list = Array.isArray(formats) ? formats : String(formats).split(",");
  const alias = { json: "json", catalog: "json", "catalog.json": "json", llms: "llms", txt: "llms", "llms.txt": "llms", md: "md", markdown: "md", "catalog.md": "md", mcp: "mcp", "mcp-config": "mcp", "mcp-config.json": "mcp" };
  const out = [];
  for (const f of list) {
    const k = alias[String(f).trim().toLowerCase()];
    if (!k) throw new Error(`unknown format: ${f} (use json, llms, md, mcp)`);
    if (!out.includes(k)) out.push(k);
  }
  return out;
}
