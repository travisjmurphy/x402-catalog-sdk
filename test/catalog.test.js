import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { crawl, exportCatalogJson, exportLlmsTxt, exportCatalogMarkdown, exportMcpConfig } from "../src/index.js";
import { startServer, standardHandler, PAYEE, DENIED } from "./helpers.js";

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BIN = path.join(ROOT, "bin", "x402-catalog-sdk.js");

test("denylisted payTo is flagged, and excluded from mcp-config (and from routes with excludeDenylisted)", async () => {
  const srv = await startServer(standardHandler({ payTo: DENIED, paid: [{ path: "/paid", amount: "10000" }] }));
  const good = await startServer(standardHandler({ paid: [{ path: "/ok", amount: "5000" }] }));
  try {
    const cat = await crawl([srv.origin, good.origin], { denylist: [DENIED.toLowerCase()] });
    const bad = cat.routes.find((r) => r.origin === srv.origin);
    assert.ok(bad.flags.includes("DENYLISTED_PAYTO"));
    assert.equal(bad.flagged, true);
    assert.equal(cat.flaggedRoutes.length, 1);
    assert.equal(cat.routes.length, 2, "flagged routes stay listed by default");
    const mcp = JSON.parse(exportMcpConfig(cat));
    const bases = mcp.x402ProxyPreset.endpoints.map((e) => e.baseUrl);
    assert.ok(!bases.includes(srv.origin));
    assert.ok(bases.includes(good.origin));
    assert.equal(mcp.excludedOrigins.length, 1);

    const strict = await crawl([srv.origin, good.origin], { denylist: [DENIED], excludeDenylisted: true });
    assert.equal(strict.routes.length, 1);
    assert.equal(strict.routes[0].origin, good.origin);
    assert.equal(strict.flaggedRoutes.length, 1);
  } finally { await srv.close(); await good.close(); }
});

test("malformed payTo is flagged", async () => {
  const srv = await startServer(standardHandler({ payTo: "0x1234", paid: [{ path: "/paid", amount: "1000" }] }));
  try {
    const cat = await crawl([srv.origin]);
    assert.ok(cat.routes[0].flags.includes("MALFORMED_PAYTO"));
    const mcp = JSON.parse(exportMcpConfig(cat));
    assert.equal(mcp.x402ProxyPreset.endpoints.length, 0);
  } finally { await srv.close(); }
});

test("all four export formats render", async () => {
  const srv = await startServer(standardHandler({ x402Json: true, mcp: true }));
  try {
    const cat = await crawl([{ id: "mock", baseUrl: srv.origin }]);
    const j = JSON.parse(exportCatalogJson(cat));
    for (const k of ["schemaVersion", "generatedAt", "summary", "origins", "routes", "flaggedRoutes"]) assert.ok(k in j, k);
    assert.equal(j.routes.length, 2);
    for (const k of ["id", "origin", "method", "path", "url", "summary", "description", "priceAtomic", "priceUsd", "network", "asset", "payTo", "inputSchema", "sources", "probed", "flags"]) {
      assert.ok(k in j.routes[0], "route field " + k);
    }
    const llms = exportLlmsTxt(cat);
    assert.match(llms, /^# x402 Catalog/);
    assert.match(llms, /\/paid/);
    assert.match(llms, /\$0\.01/);
    assert.ok(llms.includes(PAYEE));
    const md = exportCatalogMarkdown(cat);
    assert.match(md, /^# x402 Catalog/);
    assert.match(md, /\| Route \| Method \| Price \|/);
    assert.match(md, /## Mock API/);
    const mcp = JSON.parse(exportMcpConfig(cat));
    assert.equal(mcp.mcpServers["x402-mcp-proxy"].command, "npx");
    assert.deepEqual(mcp.mcpServers["x402-mcp-proxy"].args.slice(0, 3), ["-y", "x402-mcp-proxy", "serve"]);
    assert.ok(mcp.mcpServers["x402-mcp-proxy"].args.includes("--dry-run"));
    assert.equal(mcp.x402ProxyPreset.endpoints[0].baseUrl, srv.origin);
  } finally { await srv.close(); }
});

test("preset integrity: 8 live origins, no canada-pay-check, no retired wallet", () => {
  const text = readFileSync(path.join(ROOT, "presets", "loudtzu-origins.json"), "utf8");
  const p = JSON.parse(text);
  assert.equal(p.origins.length, 8);
  const ids = p.origins.map((o) => o.id).sort();
  assert.deepEqual(ids, ["agent-research-docs", "x402-deps-preflight", "x402-launch-check", "x402-payee-preflight", "x402-public-data", "x402-seller-reliability", "x402-task-router", "x402-token-cards"]);
  assert.ok(!/canada-pay-check/i.test(text));
  assert.ok(!new RegExp("a8" + "ad", "i").test(text));
  assert.equal(p.expectedPayTo.toLowerCase(), "0x26abdbd6cfc29e49dae97643ea979677744a6866");
  for (const o of p.origins) assert.match(o.baseUrl, /^https:\/\/[a-z0-9-]+\.loudtzu\.workers\.dev$/);
});

test("CLI crawl, export and list-presets", async () => {
  const srv = await startServer(standardHandler({ x402Json: true, mcp: true }));
  const dir = mkdtempSync(path.join(tmpdir(), "x402-catalog-"));
  try {
    const lp = await run(process.execPath, [BIN, "list-presets"]);
    assert.match(lp.stdout, /loudtzu-origins\t8 origins/);

    const out = path.join(dir, "crawl");
    const c = await run(process.execPath, [BIN, "crawl", "--origins", srv.origin, "--out-dir", out, "--max-probes", "1"]);
    assert.match(c.stdout, /routes: 2/);
    for (const f of ["catalog.json", "llms.txt", "CATALOG.md", "mcp-config.json"]) assert.ok(existsSync(path.join(out, f)), f);
    const cat = JSON.parse(readFileSync(path.join(out, "catalog.json"), "utf8"));
    assert.equal(cat.routes.filter((r) => r.probed).length, 1);

    const j = await run(process.execPath, [BIN, "crawl", "--origins", srv.origin, "--json"]);
    assert.equal(JSON.parse(j.stdout).routes.length, 2);

    const exp = path.join(dir, "export");
    await run(process.execPath, [BIN, "export", "--input", path.join(out, "catalog.json"), "--out-dir", exp, "--formats", "md,llms"]);
    assert.ok(existsSync(path.join(exp, "CATALOG.md")));
    assert.ok(existsSync(path.join(exp, "llms.txt")));
    assert.ok(!existsSync(path.join(exp, "catalog.json")));

    await assert.rejects(run(process.execPath, [BIN, "crawl"]), (e) => e.code === 1);
  } finally {
    await srv.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
