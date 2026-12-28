#!/usr/bin/env node
// x402-catalog-sdk CLI: crawl | export | list-presets
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { crawl, originsFromConfig } from "../src/crawler.js";
import { EXPORTERS, exportCatalogJson, normalizeFormats } from "../src/exporters.js";

const PRESETS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../presets");

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq > 2) { flags[arg.slice(2, eq)] = arg.slice(eq + 1); continue; }
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) flags[key] = true;
      else { flags[key] = next; i++; }
    } else positionals.push(arg);
  }
  return { command: positionals[0] || "help", positionals: positionals.slice(1), flags };
}

function help() {
  console.log(`x402-catalog-sdk — zero-dependency x402 discovery crawler and agent-catalog generator (unpaid, $0)

Usage:
  x402-catalog-sdk crawl (--preset <name> | --origins <url1,url2> | --config <file>) [--out-dir <dir>] [--json]
                         [--max-probes <n>] [--denylist <addr1,addr2>] [--exclude-denylisted] [--timeout <ms>]
  x402-catalog-sdk export --input <catalog.json> [--out-dir <dir>] [--formats json,llms,md,mcp]
  x402-catalog-sdk list-presets [--json]

crawl writes catalog.json, llms.txt, CATALOG.md and mcp-config.json when --out-dir is given.
Requests never carry payment headers and redirects are refused.`);
}

function readJson(file) {
  return JSON.parse(readFileSync(path.resolve(file), "utf8"));
}

function presetPath(name) {
  if (name.endsWith(".json") || name.includes("/") || name.includes(path.sep)) return path.resolve(name);
  return path.join(PRESETS_DIR, `${name}.json`);
}

function listPresets() {
  if (!existsSync(PRESETS_DIR)) return [];
  return readdirSync(PRESETS_DIR).filter((f) => f.endsWith(".json")).map((f) => {
    const doc = JSON.parse(readFileSync(path.join(PRESETS_DIR, f), "utf8"));
    let count = 0;
    try { count = originsFromConfig(doc).length; } catch { count = 0; }
    return { name: f.replace(/\.json$/, ""), file: path.join("presets", f), origins: count, description: doc.description || "" };
  });
}

function intFlag(v, name, fallback) {
  if (v === undefined) return fallback;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0) throw new Error(`--${name} must be a non-negative integer`);
  return n;
}

function writeFormats(catalog, outDir, formats, mcpOptions = {}) {
  mkdirSync(outDir, { recursive: true });
  const written = [];
  for (const f of formats) {
    const ex = EXPORTERS[f];
    const text = f === "mcp" ? ex.fn(catalog, mcpOptions) : ex.fn(catalog);
    const target = path.join(outDir, ex.file);
    writeFileSync(target, text);
    written.push(target);
  }
  return written;
}

function printSummary(catalog) {
  const s = catalog.summary;
  console.log(`Origins: ${s.originsReachable}/${s.origins} reachable | routes: ${s.routes} | probed: ${s.routesProbed} | quotes: ${s.routesQuoted} | flagged: ${s.flaggedRoutes} | spend: $${s.spendUsd}`);
  for (const o of catalog.origins) {
    const own = catalog.routes.filter((r) => r.origin === o.origin);
    const docs = Object.entries(o.discovery || {}).map(([k, d]) => `${k}=${d.ok ? "ok" : d.status || "err"}`).join(" ");
    console.log(`- ${o.id} (${o.origin}) reachable=${o.reachable} routes=${own.length} probed=${o.probedCount} quotes=${o.quotedCount} payTo=${o.payTo || "-"} network=${o.network || "-"} | ${docs}`);
  }
  const payees = Object.entries(s.payees || {});
  if (payees.length) console.log(`Payees: ${payees.map(([p, n]) => `${p} (${n} routes)`).join(", ")}`);
}

async function main() {
  const { command, positionals, flags } = parseArgs(process.argv.slice(2));
  if (command === "help" || flags.help || flags.h) { help(); return; }

  if (command === "list-presets") {
    const presets = listPresets();
    if (flags.json) console.log(JSON.stringify(presets, null, 2));
    else for (const p of presets) console.log(`${p.name}\t${p.origins} origins\t${p.description}`);
    return;
  }

  if (command === "crawl") {
    let inputs = [];
    let config = {};
    if (flags.preset) {
      config = readJson(presetPath(String(flags.preset)));
      inputs = originsFromConfig(config);
    } else if (flags.config) {
      config = readJson(String(flags.config));
      inputs = originsFromConfig(config);
    }
    if (flags.origins) inputs = inputs.concat(String(flags.origins).split(",").map((s) => s.trim()).filter(Boolean));
    inputs = inputs.concat(positionals);
    if (!inputs.length) { console.error("crawl needs --preset, --origins, --config, or origin URLs"); process.exitCode = 1; return; }
    const denylist = [
      ...(Array.isArray(config.denylist) ? config.denylist : []),
      ...(flags.denylist ? String(flags.denylist).split(",").map((s) => s.trim()).filter(Boolean) : []),
    ];
    const catalog = await crawl(inputs, {
      timeoutMs: intFlag(flags.timeout, "timeout", 10000),
      maxProbesPerOrigin: flags["max-probes"] !== undefined ? intFlag(flags["max-probes"], "max-probes", 5) : config.maxProbesPerOrigin,
      denylist,
      excludeDenylisted: Boolean(flags["exclude-denylisted"]),
      expectedPayTo: config.expectedPayTo,
      expectedNetwork: config.expectedNetwork || config.defaultNetwork,
      probe: flags["no-probe"] ? false : true,
    });
    if (flags["out-dir"]) {
      const written = writeFormats(catalog, path.resolve(String(flags["out-dir"])), ["json", "llms", "md", "mcp"]);
      if (!flags.json) console.log(`Wrote ${written.join(", ")}`);
    }
    if (flags.json) console.log(exportCatalogJson(catalog));
    else printSummary(catalog);
    if (catalog.summary.originsReachable === 0) process.exitCode = 2;
    return;
  }

  if (command === "export") {
    if (!flags.input) { console.error("export needs --input <catalog.json>"); process.exitCode = 1; return; }
    const catalog = readJson(String(flags.input));
    if (!catalog || !Array.isArray(catalog.routes)) { console.error("input is not a catalog.json (missing routes[])"); process.exitCode = 1; return; }
    const formats = normalizeFormats(flags.formats === undefined ? "all" : String(flags.formats));
    const outDir = path.resolve(String(flags["out-dir"] || "."));
    const written = writeFormats(catalog, outDir, formats);
    console.log(`Wrote ${written.join(", ")}`);
    return;
  }

  console.error(`unknown command: ${command}`);
  help();
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(`error: ${err && err.message ? err.message : err}`);
  process.exitCode = 1;
});
