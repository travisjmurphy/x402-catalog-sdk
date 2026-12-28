# x402 Catalog

Generated 2026-12-28T08:33:41.006Z by x402-catalog-sdk from unpaid ($0) discovery requests.

- Origins: 8 (8 reachable)
- Routes: 160
- Routes probed (unpaid 402): 17
- Live quotes extracted: 17
- Flagged routes (denylisted or malformed payTo): 0

| Origin | Routes | payTo | Network | Discovery docs |
|---|---:|---|---|---:|
| [Launch Check](https://x402-launch-check.loudtzu.workers.dev) | 1 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | eip155:8453 | 3/4 |
| [Seller Reliability](https://x402-seller-reliability.loudtzu.workers.dev) | 1 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | eip155:8453 | 3/4 |
| [Token Cards](https://x402-token-cards.loudtzu.workers.dev) | 2 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | eip155:8453 | 3/4 |
| [Task Router](https://x402-task-router.loudtzu.workers.dev) | 1 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | eip155:8453 | 3/4 |
| [Dependency Pre-flight](https://x402-deps-preflight.loudtzu.workers.dev) | 2 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | eip155:8453 | 3/4 |
| [Public Data](https://x402-public-data.loudtzu.workers.dev) | 4 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | eip155:8453 | 3/4 |
| [Payee Preflight](https://x402-payee-preflight.loudtzu.workers.dev) | 1 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | eip155:8453 | 3/4 |
| [Agent Research Docs](https://agent-research-docs.loudtzu.workers.dev) | 148 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | eip155:8453 | 3/4 |

## Launch Check

- Origin: https://x402-launch-check.loudtzu.workers.dev
- About: Pre-launch readiness check for web endpoints and x402 services.
- payTo: 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866
- Network: eip155:8453
- Asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913

| Route | Method | Price | Atomic | Network | payTo | Probed | Flags |
|---|---|---:|---:|---|---|---|---|
| /check<br>Check an x402 seller route | GET | $0.03 | 30000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |

## Seller Reliability

- Origin: https://x402-seller-reliability.loudtzu.workers.dev
- About: Reliability and uptime check for x402 seller endpoints.
- payTo: 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866
- Network: eip155:8453
- Asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913

| Route | Method | Price | Atomic | Network | payTo | Probed | Flags |
|---|---|---:|---:|---|---|---|---|
| /seller<br>Reliability record for one seller host | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |

## Token Cards

- Origin: https://x402-token-cards.loudtzu.workers.dev
- About: Structured onchain token risk verdict card.
- payTo: 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866
- Network: eip155:8453
- Asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913

| Route | Method | Price | Atomic | Network | payTo | Probed | Flags |
|---|---|---:|---:|---|---|---|---|
| /verdict<br>Token Verdict Card: grade, score and flags for one token | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /dd<br>Token DD Pack: verdict plus pools, LP burn and proxy admin | GET | $0.03 | 30000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |

## Task Router

- Origin: https://x402-task-router.loudtzu.workers.dev
- About: Routes agent tasks to verified tools and endpoints.
- payTo: 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866
- Network: eip155:8453
- Asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913

| Route | Method | Price | Atomic | Network | payTo | Probed | Flags |
|---|---|---:|---:|---|---|---|---|
| /route<br>Cheapest good x402 seller for one task, with receipts | GET | $0.005 | 5000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |

## Dependency Pre-flight

- Origin: https://x402-deps-preflight.loudtzu.workers.dev
- About: Preflight safety and health check for package dependencies.
- payTo: 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866
- Network: eip155:8453
- Asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913

| Route | Method | Price | Atomic | Network | payTo | Probed | Flags |
|---|---|---:|---:|---|---|---|---|
| /deps/check<br>Known advisories and verdict for one package version | GET | $0.005 | 5000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /deps/manifest<br>Known advisories for up to 20 packages | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |

## Public Data

- Origin: https://x402-public-data.loudtzu.workers.dev
- About: Open-government public data briefs (weather and civic feeds).
- payTo: 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866
- Network: eip155:8453
- Asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913

| Route | Method | Price | Atomic | Network | payTo | Probed | Flags |
|---|---|---:|---:|---|---|---|---|
| /weather/brief<br>Weather Brief US+CA | GET | $0.002 | 2000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /ca/macro<br>Canada Macro Snapshot | GET | $0.005 | 5000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /reg/radar<br>Regulatory and Recall Radar | GET | $0.005 | 5000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /company/snapshot<br>US Company Filings Snapshot | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |

## Payee Preflight

- Origin: https://x402-payee-preflight.loudtzu.workers.dev
- About: Safety preflight check on an x402 payee address or endpoint.
- payTo: 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866
- Network: eip155:8453
- Asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913

| Route | Method | Price | Atomic | Network | payTo | Probed | Flags |
|---|---|---:|---:|---|---|---|---|
| /payee/check<br>Payee Preflight | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |

## Agent Research Docs

- Origin: https://agent-research-docs.loudtzu.workers.dev
- About: Curated technical reference dossiers for AI agents.
- payTo: 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866
- Network: eip155:8453
- Asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913

| Route | Method | Price | Atomic | Network | payTo | Probed | Flags |
|---|---|---:|---:|---|---|---|---|
| /docs/a2a-protocol-essentials<br>A2A Agent Cards, task states, transports and authenticated discovery (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /docs/academic-papers-apis<br>Scholarly metadata APIs: identifiers, rate limits, credentials and reuse rights (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /docs/agent-browser-automation-official-options<br>Browser automation for agents — model tools, Playwright MCP and hosted browser limits (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /docs/agent-memory-options-compared<br>Agent memory storage: OpenAI Conversations, Claude files, Zep, Mem0 and Letta (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /docs/agent-payment-protocols-compared<br>Agent payment protocols compared: x402, MPP, L402, ACP, UCP and AP2 (what each standardizes, who built it, when to use which) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/agent-secrets-and-wallet-key-handling<br>Agent API keys, wallet credentials, rotation, scoped access and spend caps (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/agent-spend-controls-by-platform<br>Agent spending controls — what blocks a request at OpenAI, Anthropic, Google Cloud, AWS, Stripe and CDP (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/agent-spend-policy-template<br>Agent spend policy template: caps, receipts and an approval ladder for x402 buying | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/agent-tool-marketplaces-compared<br>Paid agent tool listings, seller fees, payouts and Canadian eligibility (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/agentic-market-listing-metadata<br>Coinbase Bazaar and Agentic Market: listing fields, semantic search and metadata updates (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/ai-model-licences-commercial-use<br>Commercial use of open-weight models — seven named releases and their notice obligations (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/anthropic-tool-use-and-mcp-connector<br>Claude Messages tools: execution boundary, web charges and remote MCP configuration (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/aws-marketplace-agentcore-x402-sellers<br>AWS Marketplace Agentic Commerce: seller jurisdictions, public offer fees and x402 setup (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bank-of-canada-valet-api<br>Bank of Canada Valet: FXUSDCAD, overnight target, units and reuse terms (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/base-account-and-smart-wallet-facts<br>Base Account and Coinbase Wallet SDK — passkey owners, spend permissions and sponsored gas (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/base-usdc-reference<br>Base mainnet and USDC reference for agent payments: chain ids, RPCs, contracts, fee model, a real settlement cost | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-ai-and-automated-decision-rules<br>Canadian federal AI rules — AIDA, federal administrative decisions and the voluntary code (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-business-banking-payout-facts<br>Canadian business payouts: bank separation, CRA records and FINTRAC reporting roles (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-business-registration<br>Register a business in Canada: federal incorporation steps, fees, CRA Business Number and GST/HST | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-consumer-protection-online-sales-ns<br>Nova Scotia online consumer sales — checkout disclosures, cancellation clocks and refunds (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-copyright-basics-for-data-products<br>Canadian copyright for data products — compilations, Crown works and fair dealing (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-crypto-tax-records-cra<br>Canada crypto-asset tax records and reporting basics (CRA pages only): what to keep, how to value, income vs capital, mining and staking | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-digital-products-sales-tax-matrix<br>Canadian digital sales taxes by province: GST/HST, PST, RST and Québec QST (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-digital-sellers-receiving-usd-and-usdc<br>Canadian receipts in USD and USDC, CRA conversion and FINTRAC registration triggers (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-export-controls-software-data<br>Canadian export controls for software and technology: legal trigger, category and cloud disclosure (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-federal-vs-provincial-incorporation<br>Federal versus Nova Scotia incorporation, fees, name rights, directors and annual filings (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-government-programs-for-small-digital-business<br>Canadian digital-business programs — CDAP closure, IRAP entry, SR&ED and Nova Scotia services (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-gst-hst-registration<br>Canada GST/HST registration: who must register, the $30,000 small-supplier test, how to register, rates, filing and deadlines | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-import-export-cbsa<br>Import and export commercial goods in Canada (CBSA): accounts, duties, GST, low-value limits, US surtax and export reporting | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-open-government-ckan-api<br>Canada’s CKAN catalog: bounded search, dataset detail and CSV resource retrieval (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-sanctions-screening-guide<br>Canadian sanctions screening guide: which lists exist, what is prohibited, duty to disclose, and what an official compliance program contains | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-selling-to-us-customers-tax-facts<br>Canadian digital sellers to US buyers: withholding forms, treaty profits and state sales tax (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-small-business-tax-basics-official<br>CRA small business deduction, federal rates, corporate instalments and filing deadlines (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-sole-prop-to-corporation-checklist<br>Canadian incorporation cutover: new BN, GST/HST, payroll and banking records (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-trademark-registration-cipo<br>Canadian trademark applications — CIPO class fees, searches and examination timing (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/canada-weather-msc-geomet-api<br>Canadian weather data: GeoMet city conditions, Datamart forecasts and usage terms (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/captcha-and-bot-wall-facts-for-agents<br>Verified bots and CAPTCHA checks — Cloudflare registration, reCAPTCHA and hCaptcha (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/card-rail-agent-payments-facts<br>Card-based agent checkout with ACP, Link, Visa Intelligent Commerce and Mastercard Agent Pay (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/casl-rules-for-agents-sending-email<br>CASL commercial email, evidence of consent, identification and unsubscribe deadlines (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/chatgpt-apps-sdk-submission<br>ChatGPT directory submission for remote MCP apps: reviewer access, tool scans and commerce (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/circle-gateway-nanopayments-reference<br>Circle Gateway Nanopayments — batch settlement, USDC fees and buyer and seller setup (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/claude-connectors-directory-submission<br>Claude Connectors Directory: remote MCP listing fields, authentication and review (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/cloudflare-kv-d1-r2-queues-free-limits<br>Cloudflare KV, D1, R2, Queues and Durable Objects free quotas and first paid rates (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/cloudflare-workers-cron-queues-patterns<br>Cloudflare background jobs — Cron Triggers, Queues, Workflows and Durable Object alarms (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/cloudflare-workers-free-vs-paid<br>Cloudflare Workers Free vs Paid (Nov 2026): request, CPU, memory and storage limits, prices, and what that means for a paid x402 endpoint | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/coinbase-cdp-wallets-for-agents<br>Coinbase wallets for agents — API-key custody, Wallet MCP limits and wallet-operation pricing (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/company-identifiers-lei-gleif-api<br>GLEIF LEI lookup: entity search, accounting parents, exceptions and CC0 (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/company-research-open-datasets<br>Free company-research datasets and APIs that worked with no key on 2026-11-26 (Canada, US, UK, France, Norway, Finland, Czechia, Poland, global LEI) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/crewai-autogen-compared-facts<br>CrewAI, AutoGen and Microsoft Agent Framework: lifecycle, control flow and MCP (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/crypto-public-data-apis-free-tiers<br>Public chain data: Base RPC, Etherscan v2, Blockscout, DefiLlama and CoinGecko Demo (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/eip3009-permit-permit2-explained<br>EIP-3009, EIP-2612 and Permit2 signatures, replay fields and x402 use (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/email-sending-apis-free-tiers<br>Free email API allowances — Resend, Postmark, SendGrid, SES and Mailgun (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/embedding-models-pricing-and-dims<br>Embedding models — input limits, vector dimensions and cost per million tokens (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/ens-resolution-for-agents<br>ENS address and text resolution, reverse verification, CCIP Read and L2 primary names (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/erc-8004-and-agent-identity-standards<br>ERC-8004 and ERC-8122 — draft agent identifiers, reputation records and validation (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/eu-open-data-apis-core<br>EU data APIs: catalog SPARQL, Eurostat, ECB SDMX and TED search (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/eu-vat-oss-digital-services-non-eu-sellers<br>EU VAT on non-EU digital service sales, non-Union OSS and the €10,000 threshold (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/evm-token-red-flags-checklist<br>EVM token red flags: owner, mint, pause, blacklist, fees, proxies and LP burn, checked by RPC | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/free-apis-no-key<br>47 free public APIs that worked with no API key on 2026-11-26 (and 3 that did not) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/free-hosting-for-agent-apis-compared<br>Free API hosting — quotas, idle behavior and commercial-use restrictions at eight providers (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/gdpr-basics-for-data-sellers<br>GDPR for data sellers, lawful bases, public-web collection and Article 14 notice (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/gemini-and-google-agent-tool-listing<br>Google agent listings: Gemini Connected Apps preview and Cloud Marketplace publication (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/gemini-function-calling-and-grounding<br>Gemini tools: function modes, search billing, URL context and code limits (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/geocoding-and-maps-free-apis<br>Public geocoding and OSM feature queries: service limits, licences and Canadian migration (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/github-api-limits-for-agents<br>GitHub REST, GraphQL and search quotas by credential, with retry rules (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/government-tenders-apis-by-country<br>Public tenders and awards: CanadaBuys, SAM.gov, UK notices, TED and AusTender (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/image-and-video-generation-api-prices<br>Image and video generation APIs — unit prices, output settings and commercial terms (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/l402-lightning-payments-reference<br>L402 Lightning payments — invoice challenges, macaroon credentials and proxy verification (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/langgraph-essentials<br>LangGraph: state reducers, checkpoints, human approval and deployment options (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/list-on-bazaar-agentic-market<br>How to get an x402 endpoint listed: CDP Bazaar and Agentic Market, plus the free directories, with a checklist and what can go wrong | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/llm-api-error-codes-and-retries<br>LLM API retries — rate limits, exhausted budgets, overload and context errors (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/llm-api-pricing-and-limits-nov-2026<br>LLM API text prices, context windows and default capacity across six providers (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/local-model-hardware-requirements<br>Local models on a 10 GB GPU — quantized weights, context memory and how to verify fit (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/mcp-registries-how-to-list<br>Publishing an MCP server to the official Registry, Glama, Smithery and ChatGPT (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/mcp-servers-verified-by-category<br>Official MCP servers by category, verified against the MCP Registry on 2026-11-26 (exact names to trust, and the namesake trap) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/mcp-spec-essentials<br>MCP 2026-07-28 essentials, stateless requests, OAuth and JSON-RPC errors (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/news-and-wiki-apis-free<br>Wikipedia REST, Wikidata SPARQL and GDELT: query choice, quotas and reuse (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/nova-scotia-business-registration<br>Nova Scotia sole proprietor, partnership and limited-company registration fees and renewals (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/ollama-api-reference<br>Ollama local REST API — generation, chat, embeddings, tools and model management (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/onchain-receipts-and-proof-of-payment<br>x402 proof of payment — linking an order, a chain receipt and the correct token event (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/open-data-licences-what-you-can-resell<br>Open data licences: what an agent may resell in a paid API (terms read 26 Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/open-weight-model-hosting-prices<br>Hosted gpt-oss-120b pricing — input and output rates at six inference services (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/openai-agents-sdk-essentials<br>OpenAI Agents SDK for Python: runner, handoffs, guardrails, tracing and MCP (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/openai-responses-api-tools-reference<br>OpenAI Responses tools: configuration, search charges, containers and approval (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/openapi-to-agent-tool-checklist<br>OpenAPI for agent tools: import fields, operation IDs, auth, pagination and errors (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/owasp-llm-top-10-for-tool-agents<br>OWASP LLM and agentic application Top 10 risks mapped to paid-tool controls (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/package-registry-apis-npm-pypi-crates<br>Package metadata APIs for npm, PyPI, crates.io and Maven Central (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/package-risk-check-osv-for-agents<br>Check a dependency against OSV for free: queries, batching and the licence traps (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/patents-and-trademarks-apis<br>Patent and trademark data: USPTO ODP and TSDR, EPO OPS and Canadian IP Horizons (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/pipeda-basics-for-data-sellers<br>PIPEDA for commercial data, prescribed public sources, consent and breaches (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/pricing-pages-agents-can-parse<br>Machine-readable pricing: Schema.org offers, llms.txt links, MCP hints and x402 quotes (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/prompt-injection-defense-patterns<br>Prompt-injection defenses — content provenance, tool permissions and human confirmation (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/rapidapi-provider-fees-and-payouts<br>RapidAPI Hub provider plans, 25% marketplace fee and PayPal payouts (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/robots-txt-llms-txt-ai-crawlers<br>robots.txt rules, the llms.txt proposal and AI crawler controls (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/sanctions-lists-machine-readable-sources<br>Official sanctions feeds: UN, OFAC, EU, UK and Canadian entity records (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/scraping-apis-prices-and-terms<br>Web extraction APIs — free quotas, billing units and reuse terms at five providers (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/sec-edgar-api-for-agents<br>SEC EDGAR APIs for agents: the endpoints that matter, fair-access rules and XBRL traps (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/solana-pay-and-x402-on-solana-reference<br>Solana Pay and x402 on Solana — transfer requests, SPL mints and confirmation policy (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/solana-token-red-flags-checklist<br>Solana token red flags: mint and freeze authority, Token-2022 extensions and how to read them by RPC | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/speech-to-text-and-tts-api-prices<br>Speech API prices — transcription per audio minute and synthesis per input character (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/stablecoins-for-agent-payments-facts<br>USDC, EURC, USDT and PYUSD — issuer directories, native addresses and redemption access (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/statcan-web-data-service-api<br>Statistics Canada WDS: table PIDs, vector observations, limits and licence (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/stripe-acp-merchant-onboarding<br>Stripe merchant onboarding for agent checkout: countries, catalog feeds and ACP roles (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/structured-outputs-by-provider<br>Structured final responses across OpenAI, Claude, Gemini, xAI and Mistral (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/tool-calling-json-schema-differences<br>Tool input schemas across OpenAI, Anthropic and Gemini, strictness, unions and size limits (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/uk-open-data-apis-core<br>UK open data: company profiles, ONS series, CKAN discovery and Land Registry aggregates (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/uptime-and-monitoring-free-options<br>Free uptime monitoring and logs — probe intervals, shared monitors and retention (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/us-open-data-apis-core<br>US data APIs: Data.gov replacement, Census keys, BLS, BEA and FRED limits (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/usdc-on-solana-reference<br>USDC on Solana reference for agent payments: mint, token program, decimals, fees, x402 exact scheme and a live mainnet sample | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/vector-databases-free-tiers<br>Free vector databases — capacity, query quotas and inactivity at five providers (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/vercel-ai-sdk-tools-and-mcp<br>Vercel AI SDK 7: typed tools, MCP client lifetime, streaming and providers (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/verify-x402-settlement-onchain<br>Verify an x402 payment onchain: the USDC Transfer, the EIP-3009 nonce and the facilitator tag (Base) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/wallet-security-for-bot-operators<br>Bot wallet operations — hot-wallet exposure, Safe thresholds and revoking approvals (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/web-bot-auth-and-signed-agent-requests<br>Web Bot Auth — HTTP signatures, Cloudflare key directories and provider verification (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/web-search-apis-for-agents-prices<br>Web search API prices — seven providers, retirement dates and result-storage rules (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/webhook-signature-verification-reference<br>Webhook verification in JavaScript for Stripe, GitHub, Shopify, Slack, Coinbase CDP and Cloudflare (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/what-agents-can-buy-with-a-wallet-nov-2026<br>Wallet-funded infrastructure, inbox creation, domain registrations, file storage and VPS billing (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/writing-tool-descriptions-agents-pick<br>Tool names, descriptions and parameters for OpenAI, Claude, Gemini and MCP (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-async-and-pending-payments<br>Async x402 payments: handling HTTP 202, settlement_pending and refused re-sent proofs | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-buyer-clients-by-language<br>x402 buyer clients in TypeScript, Python, Go and Rust — package names and fetch adapters (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-buyer-safety-checklist<br>x402 buyer safety checklist: caps, receipts and refusals that held up over 158 real payments | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-demand-map-nov-2026<br>x402 demand map: what agents are delegated and where paid x402 tools exist (surveys and our own buys, 26 Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-errors-and-failed-payments<br>x402 v2 HTTP errors, payment headers and failed-delivery checks (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-facilitators<br>x402 facilitators compared: fees, networks, auth and gotchas (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | 402 quote |  |
| /docs/x402-mcp-integration-patterns<br>Charging for MCP tools with x402 — challenge, authorization and settlement metadata (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-price-benchmarks-nov-2026<br>x402 price benchmarks: what 12 common agent tasks cost (paid test buys, 26 Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-seller-cloudflare<br>Ship a paid x402 endpoint on Cloudflare Workers Free: a tested pattern and the traps we hit | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-seller-pricing-and-margin-math<br>Pricing an x402 route: facilitator fees, Cloudflare Workers Free limits and the price bands buyers pay (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-tested-services-directory<br>15 best x402 services, ranked by our own paid test buys (tested 26 Nov 2026): price, volume and a value claim backed by receipts | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/x402-v2-spec-field-reference<br>x402 v2 fields — PaymentRequired, PaymentPayload and SettlementResponse (Nov 2026) | GET | $0.01 | 10000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-buy-safely-x402<br>Buy safely over x402 | GET | $0.03 | 30000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-canada-public-data<br>Free public data APIs: Canada | GET | $0.03 | 30000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-fetch-the-web<br>Fetch the web as an agent | GET | $0.03 | 30000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-implement-x402-client<br>Implement an x402 client | GET | $0.03 | 30000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-list-your-tool<br>List your tool on agent marketplaces | GET | $0.03 | 30000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-x402-buyer-safety<br>x402 buyer safety bundle: five documents for the price of three | GET | $0.03 | 30000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-x402-seller-starter<br>x402 seller starter bundle: five documents for the price of three | GET | $0.03 | 30000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-agent-wallet-security<br>Agent wallet security | GET | $0.04 | 40000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-build-mcp-server<br>Build an MCP server | GET | $0.04 | 40000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-canadian-digital-rules<br>Canadian digital-product rules | GET | $0.04 | 40000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-llm-api-pricing<br>LLM and model API pricing | GET | $0.04 | 40000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-run-an-agent-stack<br>Run an agent stack | GET | $0.04 | 40000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-sell-paid-tool-x402<br>Sell a paid tool via x402 | GET | $0.04 | 40000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-world-open-data<br>Free public data APIs: US, UK, EU and global | GET | $0.04 | 40000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-agent-payment-rails<br>Agent payment rails compared | GET | $0.05 | 50000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-canadian-seller-compliance<br>Canadian seller compliance | GET | $0.05 | 50000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-everything-vol1-vol2<br>Everything: volumes 1 and 2 | GET | $0.12 | 120000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
| /docs/bundle-everything<br>Everything: full research-docs library | GET | $0.25 | 250000 | eip155:8453 | 0x26ABDBD6cfC29e49Dae97643Ea979677744A6866 | no | NOT_PROBED |
