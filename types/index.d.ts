// Type definitions for x402-catalog-sdk

export type OriginInput =
  | string
  | {
      id?: string;
      name?: string;
      baseUrl?: string;
      origin?: string;
      url?: string;
      probePath?: string;
      description?: string;
      expectedPayTo?: string;
      expectedNetwork?: string;
      maxProbesPerOrigin?: number;
      maxProbeRoutes?: number;
    };

export interface CrawlOptions {
  timeoutMs?: number;
  maxProbesPerOrigin?: number;
  denylist?: string[];
  excludeDenylisted?: boolean;
  expectedPayTo?: string;
  expectedNetwork?: string;
  probe?: boolean;
  concurrency?: number;
  fetchImpl?: typeof fetch;
}

export interface DiscoveryDocStatus {
  path: string;
  status: number;
  ok: boolean;
  redirected: boolean;
  error: string | null;
  latencyMs: number;
  fallbackUsed?: boolean;
  primaryStatus?: number;
}

export interface QuoteOption {
  index: number;
  scheme: string | null;
  network: string | null;
  asset: string | null;
  payTo: string | null;
  amount: string | null;
  amountField: string | null;
  priceUsd: string | null;
}

export interface PaymentRequiredParse {
  ok: boolean;
  version: number | null;
  source: string | null;
  encoding: string | null;
  accepts: QuoteOption[];
  errors: string[];
  warnings: string[];
}

export interface ProbeResult {
  status: number;
  latencyMs: number;
  is402: boolean;
  redirected: boolean;
  error: string | null;
  quote: {
    payTo: string | null;
    network: string | null;
    asset: string | null;
    amount: string | null;
    scheme: string | null;
    options: number;
  } | null;
  quoteSource: string | null;
  x402Version: number | null;
}

export interface CatalogRoute {
  id: string;
  origin: string;
  originId: string;
  method: string;
  path: string;
  url: string;
  summary: string | null;
  description: string | null;
  priceAtomic: string | null;
  priceUsd: string | null;
  declaredPriceAtomic: string | null;
  network: string | null;
  asset: string | null;
  payTo: string | null;
  payToInherited?: boolean;
  inputSchema: Record<string, unknown> | null;
  sources: string[];
  probed: boolean;
  probe: ProbeResult | null;
  paid: boolean | null;
  templated: boolean;
  flags: string[];
  flagged: boolean;
  declared?: QuoteOption;
}

export interface CatalogOrigin {
  id: string;
  name: string;
  origin: string;
  description: string | null;
  reachable: boolean;
  expectedPayTo: string | null;
  payTo: string | null;
  payToConsistent: boolean;
  observedPayTos: string[];
  network: string | null;
  asset: string | null;
  discovery: Record<string, DiscoveryDocStatus>;
  discoveryFound: number;
  routeCount: number;
  probedCount: number;
  quotedCount: number;
  maxProbes: number;
  errors: string[];
  latencyMs: number;
}

export interface FlaggedRoute {
  id: string;
  origin: string;
  method: string;
  path: string;
  payTo: string | null;
  flags: string[];
}

export interface Catalog {
  schemaVersion: string;
  generatedAt: string;
  generator: string;
  options: {
    timeoutMs: number;
    maxProbesPerOrigin: number;
    denylist: string[];
    excludeDenylisted: boolean;
  };
  summary: {
    origins: number;
    originsReachable: number;
    routes: number;
    routesProbed: number;
    routesQuoted: number;
    flaggedRoutes: number;
    denylistedRoutes: number;
    payees: Record<string, number>;
    paid: boolean;
    spendUsd: string;
  };
  origins: CatalogOrigin[];
  routes: CatalogRoute[];
  flaggedRoutes: FlaggedRoute[];
}

export interface McpExportOptions {
  serverName?: string;
  command?: string;
  preset?: string;
  presetPath?: string;
  presetName?: string;
}

export type ExportFormat = "json" | "llms" | "md" | "mcp";

export declare const SCHEMA_VERSION: string;
export declare const DEFAULT_TIMEOUT_MS: number;
export declare const DEFAULT_MAX_PROBES: number;
export declare const BASE_MAINNET: string;
export declare const BASE_USDC: string;
export declare const BLOCKING_FLAGS: readonly string[];
export declare const DISCOVERY_PATHS: Readonly<{
  x402Json: string;
  x402Legacy: string;
  mcp: string;
  openapi: string;
  llms: string;
}>;
export declare const EXPORTERS: Readonly<Record<ExportFormat, { file: string; fn: (catalog: Catalog, options?: McpExportOptions) => string }>>;

export declare function crawl(origins: OriginInput[] | Record<string, unknown>, options?: CrawlOptions): Promise<Catalog>;
export declare function crawlOrigin(origin: OriginInput, options?: CrawlOptions): Promise<CatalogOrigin & { routes: CatalogRoute[] }>;
export declare function fetchDiscovery(origin: string, options?: CrawlOptions): Promise<{ docs: Record<string, unknown>; discovery: Record<string, DiscoveryDocStatus> }>;
export declare function fetchUnpaid(url: string, options?: CrawlOptions & { method?: string; accept?: string }): Promise<{
  ok: boolean;
  status: number;
  headers: Headers | null;
  body: string;
  redirected: boolean;
  location: string | null;
  error: string | null;
  latencyMs: number;
}>;
export declare function probeRoute(route: { url: string; method?: string }, options?: CrawlOptions & { preferredNetwork?: string }): Promise<ProbeResult>;
export declare function normalizeOriginInput(input: OriginInput, defaults?: { expectedPayTo?: string; expectedNetwork?: string }): Record<string, unknown>;
export declare function originsFromConfig(doc: unknown): OriginInput[];
export declare function isFlaggedRoute(route: { flags?: string[] }): boolean;

export declare function parsePaymentRequired(input: { headers?: Headers | Record<string, string> | null; body?: unknown }): PaymentRequiredParse;
export declare function parseWellKnownX402(doc: unknown, baseOrigin: string): Array<Record<string, unknown>>;
export declare function parseOpenApi(doc: unknown, baseOrigin: string): { routes: Array<Record<string, unknown>>; title: string | null; description: string | null };
export declare function parseMcpManifest(doc: unknown, baseOrigin: string): { routes: Array<Record<string, unknown>>; name: string | null };
export declare function parseLlmsTxt(text: string, baseOrigin: string): { routes: Array<Record<string, unknown>>; title: string | null; description: string | null };
export declare function decodeHeaderValue(input: unknown): { value: unknown; encoding: string } | null;
export declare function selectOption(accepts: QuoteOption[], preferredNetwork?: string): QuoteOption | null;
export declare function formatUsd(atomic: string | bigint | number): string | null;
export declare function usdToAtomic(usd: string | number): string | null;
export declare function normalizeNetwork(network: string): string | null;
export declare function isEvmAddress(address: string): boolean;
export declare function sameAddress(a: string, b: string): boolean;
export declare function splitUrl(raw: string, baseOrigin?: string): { origin: string; path: string; url: string } | null;

export declare function exportCatalogJson(catalog: Catalog): string;
export declare function exportLlmsTxt(catalog: Catalog): string;
export declare function exportCatalogMarkdown(catalog: Catalog): string;
export declare function exportMcpConfig(catalog: Catalog, options?: McpExportOptions): string;
export declare function normalizeFormats(formats?: string | string[] | null): ExportFormat[];
