# x402-catalog-sdk

Zero-dependency x402 endpoint discovery crawler and agent-catalog generator. CLI and JavaScript/TypeScript SDK for Node 20+.

It reads public discovery documents and unpaid HTTP 402 quotes. It never sends a payment header, never follows redirects, and never settles a payment.

## What it does

Given x402 origins, the crawler fetches, in parallel, with a per-request timeout (`AbortSignal.timeout`) and `redirect: "manual"`:

- `/.well-known/x402.json`, falling back to `/.well-known/x402`
- `/.well-known/mcp.json`
- `/openapi.json`
- `/llms.txt`

It then probes discovered paid routes without paying (default `maxProbesPerOrigin` is 5) and reads `payTo`, `network`, `asset`, and the atomic amount from the `PAYMENT-REQUIRED` header (base64 or base64url JSON) or a v1 JSON body. Amounts are micro-USDC and are formatted with `BigInt` as a USD string.

Every route is normalized to one schema: `id`, `origin`, `method`, `path`, `url`, `summary`, `description`, `priceAtomic`, `priceUsd`, `network`, `asset`, `payTo`, `inputSchema`, `sources`, `probed`, `flags`.

Routes whose `payTo` is on a case-insensitive denylist, or is malformed, are flagged. They stay in `catalog.json` by default and are left out of `mcp-config.json`. Pass `excludeDenylisted: true` (CLI `--exclude-denylisted`) to drop them from the route list as well.

## Install

```bash
git clone <this repo>
cd x402-catalog-sdk
npm test
```

No runtime dependencies.

## CLI

```bash
node bin/x402-catalog-sdk.js crawl --preset loudtzu-origins --out-dir examples/loudtzu
node bin/x402-catalog-sdk.js crawl --origins https://example.com --json
node bin/x402-catalog-sdk.js crawl --config ./origins.json --max-probes 3 --timeout 8000 --denylist 0x000000000000000000000000000000000000dead
node bin/x402-catalog-sdk.js export --input examples/loudtzu/catalog.json --out-dir examples/loudtzu --formats json,llms,md,mcp
node bin/x402-catalog-sdk.js list-presets
```

`crawl --out-dir` writes all four formats:

| File | Contents |
|---|---|
| `catalog.json` | Machine-readable index: `schemaVersion`, `generatedAt`, `summary`, `origins`, `routes`, `flaggedRoutes` |
| `llms.txt` | Short directory for agents: origins, routes, prices, network, `payTo`, discovery links |
| `CATALOG.md` | Markdown reference grouped by origin, routes sorted by price |
| `mcp-config.json` | Cursor / Claude Desktop `mcpServers` entry that starts `x402-mcp-proxy` in dry-run, plus an embedded proxy preset. Origins with a denylisted, malformed, or missing `payTo` are excluded |

The proxy reads origins from a preset file (`--preset <file.json>`), not from `--config`. Save the `x402ProxyPreset` object from `mcp-config.json` to the file named in the server args (default `./x402-proxy-preset.json`).

## Preset

`presets/loudtzu-origins.json` lists 8 live LOUDTZU mainnet Workers that pay `0x26ABDBD6cfC29e49Dae97643Ea979677744A6866` on `eip155:8453`:

- x402-launch-check
- x402-seller-reliability
- x402-token-cards
- x402-task-router
- x402-deps-preflight
- x402-public-data
- x402-payee-preflight
- agent-research-docs

It leaves out endpoints that are offline for refresh and older Workers that pay a retired wallet.

A live unpaid crawl of that preset is saved in `examples/loudtzu/`.

## SDK

```js
import { crawl, exportCatalogJson, exportLlmsTxt, exportCatalogMarkdown, exportMcpConfig } from "./src/index.js";

const catalog = await crawl(["https://x402-launch-check.loudtzu.workers.dev"], {
  maxProbesPerOrigin: 5,
  timeoutMs: 10000,
  denylist: [],
});
console.log(exportCatalogJson(catalog));
```

See [docs/API.md](docs/API.md).

## Safety

- Unpaid requests only. No payment headers.
- Redirects (HTTP 3xx) are refused on discovery and on 402 probes.
- A malformed discovery document is recorded as an error; the origin still crawls from the other sources.
- Denylist matching is case-insensitive.

## License

MIT. Copyright (c) 2026 LOUDTZU.
