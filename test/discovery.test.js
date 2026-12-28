import test from "node:test";
import assert from "node:assert/strict";
import { parsePaymentRequired, parseLlmsTxt } from "../src/index.js";
import { crawl as crawlFn } from "../src/crawler.js";
import { formatUsd } from "../src/parser.js";
import { startServer, standardHandler, PAYEE, quote, paymentRequired, json } from "./helpers.js";

test("discovers via /.well-known/x402.json, mcp.json, openapi and llms.txt, and extracts header quotes", async () => {
  const seen = [];
  const srv = await startServer(standardHandler({ x402Json: true, mcp: true, seen }));
  try {
    const cat = await crawlFn([srv.origin]);
    assert.equal(cat.origins.length, 1);
    const o = cat.origins[0];
    assert.equal(o.discovery.x402.fallbackUsed, false);
    assert.equal(o.discovery.x402.path, "/.well-known/x402.json");
    assert.equal(o.discovery.mcp.ok, true);
    assert.equal(o.discovery.openapi.ok, true);
    assert.equal(o.discovery.llms.ok, true);
    assert.equal(cat.routes.length, 2);
    const paid = cat.routes.find((r) => r.path === "/paid");
    assert.deepEqual(paid.sources, ["well-known-x402", "well-known-mcp", "openapi", "llms.txt", "probe-402"]);
    assert.equal(paid.priceAtomic, "10000");
    assert.equal(paid.priceUsd, "0.01");
    assert.equal(paid.payTo, PAYEE);
    assert.equal(paid.network, "eip155:8453");
    assert.equal(paid.probed, true);
    assert.equal(paid.inputSchema.properties.q.type, "string");
    assert.ok(!cat.routes.some((r) => r.path === "/free"));
    assert.ok(seen.every((s) => s.payment === null), "no payment header is ever sent");
  } finally { await srv.close(); }
});

test("falls back to /.well-known/x402 and parses a v1 JSON body quote", async () => {
  const srv = await startServer(standardHandler({ x402Json: false, bodyQuote: true, paid: [{ path: "/v1", amount: "2500" }] }));
  try {
    const cat = await crawlFn([srv.origin]);
    const o = cat.origins[0];
    assert.equal(o.discovery.x402.fallbackUsed, true);
    assert.equal(o.discovery.x402.path, "/.well-known/x402");
    assert.equal(cat.routes.length, 1);
    assert.equal(cat.routes[0].priceAtomic, "2500");
    assert.equal(cat.routes[0].priceUsd, "0.0025");
    assert.equal(cat.routes[0].probe.quoteSource, "body");
  } finally { await srv.close(); }
});

test("parsePaymentRequired handles base64, base64url and v1 maxAmountRequired", () => {
  const q = quote(PAYEE, "1234567");
  const b64 = Buffer.from(JSON.stringify(q)).toString("base64");
  const a = parsePaymentRequired({ headers: { "PAYMENT-REQUIRED": b64 } });
  assert.equal(a.ok, true);
  assert.equal(a.accepts[0].amount, "1234567");
  const v1 = { x402Version: 1, accepts: [{ scheme: "exact", network: "base", maxAmountRequired: "42", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", payTo: PAYEE }] };
  const b = parsePaymentRequired({ body: JSON.stringify(v1) });
  assert.equal(b.accepts[0].network, "eip155:8453");
  assert.equal(b.accepts[0].amount, "42");
  assert.equal(formatUsd("1234567"), "1.234567");
  assert.equal(formatUsd("1000000"), "1");
  assert.equal(parsePaymentRequired({ body: "garbage" }).ok, false);

});

test("refuses redirects on discovery and on the 402 probe", async () => {
  const disc = await startServer(standardHandler({ redirectDiscovery: true, legacy: false }));
  const probe = await startServer(standardHandler({ redirectProbe: true, paid: [{ path: "/paid", amount: "10000" }] }));
  try {
    const a = await crawlFn([disc.origin]);
    assert.equal(a.origins[0].discovery.x402.redirected, true);
    assert.match(a.origins[0].discovery.x402.error, /redirect refused/);
    const b = await crawlFn([probe.origin]);
    const r = b.routes.find((x) => x.path === "/paid");
    assert.equal(r.probed, true);
    assert.equal(r.probe.redirected, true);
    assert.ok(r.flags.includes("PROBE_REDIRECT_REFUSED"));
    assert.equal(r.payTo, null);
  } finally { await disc.close(); await probe.close(); }
});

test("malformed JSON and partial failures do not crash the crawl", async () => {
  const bad = await startServer(standardHandler({ malformedOpenapi: true }));
  const dead = "http://127.0.0.1:9";
  try {
    const cat = await crawlFn([bad.origin, dead, "not a url"]);
    assert.equal(cat.origins.length, 3);
    assert.equal(cat.origins[0].discovery.openapi.ok, false);
    assert.match(cat.origins[0].discovery.openapi.error, /malformed JSON/);
    assert.equal(cat.routes.filter((r) => r.origin === bad.origin).length, 2);
    assert.equal(cat.origins[1].reachable, false);
    assert.equal(cat.origins[2].reachable, false);
    assert.ok(cat.origins[2].errors.length > 0);
  } finally { await bad.close(); }
});

test("max probes per origin is bounded", async () => {
  const paid = Array.from({ length: 8 }, (_, i) => ({ path: `/p${i}`, amount: "1000" }));
  const srv = await startServer(standardHandler({ paid }));
  try {
    const cat = await crawlFn([srv.origin], { maxProbesPerOrigin: 3 });
    assert.equal(cat.routes.length, 8);
    assert.equal(cat.routes.filter((r) => r.probed).length, 3);
    const none = await crawlFn([srv.origin], { maxProbesPerOrigin: 0 });
    assert.equal(none.routes.filter((r) => r.probed).length, 0);
  } finally { await srv.close(); }
});

test("request timeout is enforced", async () => {
  const srv = await startServer((req, res) => { setTimeout(() => { res.writeHead(200); res.end("{}"); }, 1500); });
  try {
    const t0 = Date.now();
    const cat = await crawlFn([srv.origin], { timeoutMs: 200 });
    assert.ok(Date.now() - t0 < 1400);
    assert.equal(cat.origins[0].reachable, false);
    assert.match(cat.origins[0].errors.join(" "), /timeout/);
  } finally { await srv.close(); }
});

test("llms.txt parser skips previews and free lines", () => {
  const txt = "# T\n\n> About\n\n- [Doc](https://a.example/docs/x/preview)\n- Paid GET https://a.example/docs/x ($0.010)\n- Free: https://a.example/openapi.json\n";
  const r = parseLlmsTxt(txt, "https://a.example");
  assert.equal(r.title, "T");
  assert.deepEqual(r.routes.map((x) => x.path), ["/docs/x"]);
  assert.equal(r.routes[0].priceAtomic, "10000");
});
