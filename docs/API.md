# API

All modules are ESM and have no runtime dependencies. Import from `src/index.js`.

## crawl(origins, options?)

Crawls origins in parallel and returns a catalog.

`origins` may be an array of URL strings or origin objects, or a preset/config object with `origins` or `endpoints`.

Origin object fields: `id`, `name`, `baseUrl`, `probePath`, `description`, `expectedPayTo`, `expectedNetwork`, `maxProbesPerOrigin`.

Options:

| Option | Default | Meaning |
|---|---|---|
| `timeoutMs` | 10000 | Per-request timeout |
| `maxProbesPerOrigin` | 5 | Maximum unpaid 402 probes per origin |
| `denylist` | [] | Wallet addresses, matched case-insensitively |
| `excludeDenylisted` | false | Drop flagged routes from `routes` |
| `expectedPayTo` | unset | Flag `PAYTO_MISMATCH` when a live quote differs |
| `expectedNetwork` | unset | Flag `NETWORK_MISMATCH` |
| `probe` | true | Set false to skip 402 probes |
| `concurrency` | 8 | Origins crawled at once |
| `fetchImpl` | `globalThis.fetch` | Injectable fetch, used by tests |

Catalog shape:

```json
{
  "schemaVersion": "x402-catalog-sdk/catalog/1",
  "generatedAt": "ISO-8601",
  "summary": {},
  "origins": [],
  "routes": [],
  "flaggedRoutes": []
}
```

Route fields: `id`, `origin`, `originId`, `method`, `path`, `url`, `summary`, `description`, `priceAtomic`, `priceUsd`, `declaredPriceAtomic`, `network`, `asset`, `payTo`, `inputSchema`, `sources`, `probed`, `probe`, `flags`, `flagged`.

`sources` values: `well-known-x402`, `well-known-mcp`, `openapi`, `llms.txt`, `preset`, `probe-402`.

Blocking flags, which mark a route as flagged: `DENYLISTED_PAYTO`, `MALFORMED_PAYTO`, `MISSING_PAYTO`. Other flags: `NOT_PROBED`, `PROBE_NOT_402`, `PROBE_REDIRECT_REFUSED`, `QUOTE_UNPARSEABLE`, `PAYTO_MISMATCH`, `NETWORK_MISMATCH`, `PRICE_MISMATCH`.

Unprobed routes inherit the origin `payTo`, network, and asset when every successful probe on that origin agreed. Their price comes from OpenAPI or llms.txt when the route was not probed.

## crawlOrigin(origin, options?)

Crawls one origin and returns the origin record plus its `routes`.

## fetchDiscovery(origin, options?)

Fetches the discovery documents. Returns `docs` and per-document `discovery` status, including `fallbackUsed` when `/.well-known/x402` was used.

## fetchUnpaid(url, options?)

One GET (or other method) with `redirect: "manual"` and `AbortSignal.timeout`. A 3xx response sets `redirected: true` and is not followed.

## probeRoute(route, options?)

Unpaid request to one route. On HTTP 402, parses the quote.

## Parsers

- `parsePaymentRequired({ headers, body })` reads `PAYMENT-REQUIRED`, `X-PAYMENT-REQUIRED`, or a JSON body.
- `parseWellKnownX402(doc, baseOrigin)`
- `parseMcpManifest(doc, baseOrigin)`
- `parseOpenApi(doc, baseOrigin)`
- `parseLlmsTxt(text, baseOrigin)`
- `decodeHeaderValue(value)`
- `selectOption(accepts, preferredNetwork?)`
- `formatUsd(atomic)` returns an exact USD string from micro-USDC.
- `usdToAtomic(usd)`
- `normalizeNetwork(network)`
- `isEvmAddress(address)`, `sameAddress(a, b)`, `splitUrl(raw, baseOrigin?)`

## Exporters

- `exportCatalogJson(catalog)` returns `catalog.json` text.
- `exportLlmsTxt(catalog)` returns `llms.txt` text.
- `exportCatalogMarkdown(catalog)` returns `CATALOG.md` text.
- `exportMcpConfig(catalog, options?)` returns `mcp-config.json` text. Options: `serverName`, `command`, `preset`, `presetPath`, `presetName`.
- `normalizeFormats(formats)` accepts `json`, `llms`, `md`, `mcp`, or `all`.

## CLI

```
x402-catalog-sdk crawl (--preset <name> | --origins <url1,url2> | --config <file>) [--out-dir <dir>] [--json]
                       [--max-probes <n>] [--denylist <addr1,addr2>] [--exclude-denylisted] [--timeout <ms>]
x402-catalog-sdk export --input <catalog.json> [--out-dir <dir>] [--formats json,llms,md,mcp]
x402-catalog-sdk list-presets [--json]
```

Exit codes: `0` success, `1` usage or input error, `2` when crawl found no reachable origin.
