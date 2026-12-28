import http from "node:http";

export const PAYEE = "0x1111111111111111111111111111111111111111";
export const DENIED = "0x000000000000000000000000000000000000dEaD";
export const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

export function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString("base64url");
}

export function quote(payTo = PAYEE, amount = "10000", network = "eip155:8453") {
  return { x402Version: 2, accepts: [{ scheme: "exact", network, amount, asset: USDC, payTo, maxTimeoutSeconds: 60 }] };
}

/** Start a local mock server. handler(req, res, origin) */
export async function startServer(handler) {
  const server = http.createServer((req, res) => handler(req, res, origin));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  return {
    origin,
    server,
    async close() {
      server.closeAllConnections?.();
      await new Promise((r) => server.close(r));
    },
  };
}

export function json(res, status, body, headers = {}) {
  res.writeHead(status, { "content-type": "application/json", ...headers });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
}

export function paymentRequired(res, q, { header = true } = {}) {
  if (header) {
    res.writeHead(402, { "content-type": "application/json", "payment-required": b64url(q) });
    res.end(JSON.stringify({ error: "payment required" }));
  } else {
    res.writeHead(402, { "content-type": "application/json" });
    res.end(JSON.stringify(q));
  }
}

/**
 * A standard mock x402 origin.
 * opts: { x402Json: bool, legacy: bool, mcp: bool, payTo, bodyQuote: bool, redirectDiscovery: bool, redirectProbe: bool, malformedOpenapi: bool, paid: [{path, amount, method}] }
 */
export function standardHandler(opts = {}) {
  const paid = opts.paid || [{ path: "/paid", amount: "10000" }, { path: "/other", amount: "20000" }];
  return (req, res, origin) => {
    const url = new URL(req.url, origin);
    const p = url.pathname;
    if (opts.seen) opts.seen.push({ method: req.method, path: p, payment: req.headers["x-payment"] || req.headers["payment-signature"] || null });
    if (p === "/.well-known/x402.json") {
      if (opts.redirectDiscovery) { res.writeHead(302, { location: origin + "/elsewhere" }); res.end(); return; }
      if (opts.x402Json) return json(res, 200, { x402Version: 2, resources: paid.map((r) => origin + r.path) });
      return json(res, 404, { error: "not found" });
    }
    if (p === "/.well-known/x402") {
      if (opts.legacy === false) return json(res, 404, {});
      return json(res, 200, { version: 1, resources: paid.map((r) => origin + r.path) });
    }
    if (p === "/.well-known/mcp.json") {
      if (!opts.mcp) return json(res, 404, {});
      return json(res, 200, { name: "mock", tools: paid.map((r) => ({ name: "tool" + r.path.replace(/\W/g, "_"), description: "Tool " + r.path, inputSchema: { type: "object", properties: {} }, _meta: {}, x402: { url: origin + r.path, method: r.method || "GET" } })) });
    }
    if (p === "/openapi.json") {
      if (opts.malformedOpenapi) { res.writeHead(200, { "content-type": "application/json" }); res.end("{not json"); return; }
      const paths = { "/free": { get: { summary: "Free", security: [] } } };
      for (const r of paid) {
        paths[r.path] = { [(r.method || "GET").toLowerCase()]: { summary: "Paid " + r.path, parameters: [{ name: "q", in: "query", schema: { type: "string" } }], "x-payment-info": { price: { mode: "fixed", currency: "USD", amount: (Number(r.amount) / 1e6).toFixed(6) } } } };
      }
      return json(res, 200, { openapi: "3.1.0", info: { title: "Mock API", description: "Mock origin" }, paths });
    }
    if (p === "/llms.txt") {
      res.writeHead(200, { "content-type": "text/plain" });
      res.end(["# Mock API", "", "> Mock origin", "", "- Free: " + origin + "/free", ...paid.map((r) => `- Paid ${r.method || "GET"} ${origin}${r.path} ($${(Number(r.amount) / 1e6).toFixed(3)})`)].join("\n"));
      return;
    }
    const hit = paid.find((r) => r.path === p);
    if (hit) {
      if (opts.redirectProbe) { res.writeHead(302, { location: "https://example.invalid/paid" }); res.end(); return; }
      return paymentRequired(res, quote(hit.payTo || opts.payTo || PAYEE, hit.amount), { header: !opts.bodyQuote });
    }
    if (p === "/free") return json(res, 200, { ok: true });
    return json(res, 404, { error: "not found" });
  };
}
