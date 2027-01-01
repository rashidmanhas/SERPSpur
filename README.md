<p align="center">
  <a href="https://serpspur.com/api-docs/">
    <img src="https://serpspur.com/wp-content/uploads/2026/03/Primary-Logo-Hi-Res-.png?v=2" alt="SERPSpur" width="280" />
  </a>
</p>

<h1 align="center">SERPSpur Universal SEO &amp; AI Intelligence API (v3.0)</h1>

<p align="center">
  Official developer documentation, OpenAPI 3.1 specifications, Postman collections, client code examples, and the **Model Context Protocol (MCP) server &amp; `stdio` bridge** for all <strong>7 live SERPSpur REST APIs (24 endpoints)</strong>.
</p>

<p align="center">
  <a href="https://serpspur.com/api-docs/"><img src="https://img.shields.io/badge/API_Version-v3.0-10b981?style=flat-square" alt="API Version v3.0" /></a>
  <a href="./docs/mcp-server.md"><img src="https://img.shields.io/badge/MCP-24_Tools_%7C_OAuth_2.1-8b5cf6?style=flat-square" alt="MCP Server 24 Tools | OAuth 2.1" /></a>
  <a href="./openapi.yaml"><img src="https://img.shields.io/badge/OpenAPI-3.1.0-3b82f6?style=flat-square" alt="OpenAPI 3.1.0" /></a>
  <a href="./docs/credits-and-vault-caching.md"><img src="https://img.shields.io/badge/Sandbox-0_Credits_Free-0f172a?style=flat-square" alt="0-Credit Sandbox" /></a>
  <a href="https://serpspur.com/api-docs/pricing-calculator/"><img src="https://img.shields.io/badge/Cost_Calculator-Live-6366f1?style=flat-square" alt="Interactive Cost Calculator" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="MIT License" /></a>
</p>

---

## Live Developer Resources

| Resource | URL |
| :--- | :--- |
| **Developer Portal & Live Playground** | https://serpspur.com/api-docs/ |
| **Connect via MCP (AI Agents & IDEs)** | https://serpspur.com/api-docs/?tab=mcp |
| **MCP Server Documentation Hub** | https://serpspur.com/api-docs/mcp-server/ |
| **Remote MCP Endpoint (Streamable HTTP)** | `https://serpspur.com/api/v1/mcp` |
| **Interactive API Cost Calculator** | https://serpspur.com/api-docs/pricing-calculator/ |
| **Live OpenAPI 3.1 Spec (JSON)** | https://serpspur.com/api/v1/openapi.json |
| **API Pricing & Rollover Credits** | https://serpspur.com/pricing/?tab=api |
| **Live System Status & Uptime** | https://serpspur.com/system-status/ |
| **Browser Extension (Chrome, Edge, Firefox)** | https://serpspur.com/browser-extension/ |

---

## 7 Live SEO & AI Intelligence APIs

All 7 APIs share one unified REST gateway at **`https://serpspur.com/api/v1`**, one unified never-expiring rollover credit wallet, and strict **0-credit billing** on all sandbox calls, 4xx/5xx errors, and Vault batch misses.

| # | API Module | What It Delivers | Endpoints | Reference Guide |
| :-: | :--- | :--- | :-: | :--- |
| **0** | **Core Gateway & Auth** | Dual Auth (`Bearer`, `X-API-Key`, HTTP Basic), rate limits, headers, error codes, low-balance webhooks, OpenAPI 3.1 | 2 | [Authentication & Quotas](./docs/authentication-and-quotas.md) |
| **1** | **Site Audit & Async Crawl API** | Real Headless Chrome rendering (desktop & mobile), Core Web Vitals (`LCP`, `CLS`, `TTFB`, `INP`, `TBT`), 60+ On-Page SEO signals, AI-bot readiness (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `/llms.txt`), async 5–100 page crawls with unused-page auto-refund & RFC-4180 CSV export | 5 | [Site Audit & Crawl API](./docs/site-audit-api.md) |
| **2** | **Backlinks & Competitor Gap API** | Domain Rank (`0–100`), 11 zero-surcharge filters (CMS/platform, link type, spam score, semantic location, TLD, live/lost), unlimited cursor pagination (millions of links), competitor backlink gap intersections & CSV export | 3 | [Backlinks & Gap API](./docs/backlinks-api.md) |
| **3** | **Keyword Research API** | Live search volume, 12-month seasonality sparklines, YoY/QoQ momentum, KD (`0–100`), Top-10 referring domains & dofollow links needed to rank, forum-weakness signals, Depth 0–4 clusters (up to 200 KWs), 50-KW batch vault & Golden Gems feed | 3 | [Keyword Research API](./docs/keyword-research-api.md) |
| **4** | **7-Engine Live SERP API** | Live organic rankings, AI Overviews, SERP features, and automatic target-domain rank matching across **Google, Bing, YouTube, Yahoo!, Seznam.cz, Naver, and Baidu** — single or parallel multi-engine | 2 | [7-Engine SERP API](./docs/serp-api.md) |
| **5** | **AI Mentions & GEO Visibility API** | Quantify brand citations, AI search impressions, `0–100` GEO Visibility Score, top citing domains, and LLM entity associations across **ChatGPT** and **Google AI Overviews** | 2 | [AI Mentions (GEO) API](./docs/ai-mentions-geo-api.md) |
| **6** | **Domain Traffic & Competitor Explorer API** | Deduplicated worldwide organic & paid traffic, equivalent PPC value (USD), SERP position buckets, keyword momentum, country breakdown & zero-cost cross-vault enrichment | 2 | [Domain Explorer API](./docs/domain-explorer-api.md) |
| **7** | **TAI™ Traffic Authenticity API** | Proprietary 4-pillar fake traffic & ad-fraud forensics (Intent Authenticity, Referral Hygiene, Authority Equilibrium, Routing Integrity), `0.00–1.00` valuation multiplier, boolean cloaking/botnet flags & verifiable certificate URL | 2 | [TAI™ Forensics API](./docs/tai-forensics-api.md) |
| **8** | **MCP Server & OAuth 2.1** | Remote Streamable HTTP MCP gateway (`2025-06-18` / `2025-03-26` / `2024-11-05`), **24 tools** (20 SEO/AI + 4 free saved-project reads), 4 workflow prompts, 2 docs resources, OAuth 2.1 + PKCE (`S256`) + RFC 7591 dynamic client registration | 3 | [MCP Server Guide](./docs/mcp-server.md) |

---

## Model Context Protocol (MCP) Server

Connect **any MCP-compatible AI tool** — **Claude (Web & Desktop), ChatGPT, Claude Code, Cursor, Gemini CLI, OpenAI Codex CLI, VS Code, Windsurf, Docker, Antigravity, n8n, Make, LangChain, Cline, Zed**, and custom agents — directly to SERPSpur with **24 MCP tools**, **4 workflow prompts**, **2 live documentation resources**, and per-key daily credit guardrails (recommended `500 Cr/day`).

- **Remote Streamable HTTP Endpoint (Zero Install):** `POST https://serpspur.com/api/v1/mcp` *(alias: `https://serpspur.com/mcp`; browser `GET` returns HTTP `405` by spec)*
- **1-Click OAuth 2.1 + PKCE (`S256`):** Automatic discovery via `/.well-known/oauth-protected-resource` & `/.well-known/oauth-authorization-server` for Claude, ChatGPT, Claude Code, and Cursor connectors
- **API Key Auth:** Standard `Authorization: Bearer ss_live_...`, `X-API-Key: ss_live_...`, or HTTP Basic Auth (try `ss_live_sandbox_demo` at **0 credits**)
- **Local `stdio` Bridge & Docker:** Zero-dependency Node.js 18+ wrapper + non-root Alpine [`Dockerfile`](./mcp/Dockerfile) in [`./mcp/`](./mcp/) (one file: `node serpspur-mcp.js`, or `docker build -t serpspur-mcp https://github.com/rashidmanhas/SERPSpur.git#main:mcp`)

See the full setup guide for all 10 client families, compatibility matrix, tool catalog, credit safety rules, and OAuth sequence diagrams in **[`docs/mcp-server.md`](./docs/mcp-server.md)** or open the interactive tabbed setup portal at **[serpspur.com/api-docs/?tab=mcp](https://serpspur.com/api-docs/?tab=mcp)**.

---

## Browser Extension (Chrome, Edge & Firefox)

The free **SERPSpur SEO & TAI™ Forensics Toolbar** (v1.1.2) brings SERPSpur into your browser:

- **Free, with no account:** a local on-page SEO, Open Graph and Core Web Vitals inspector at 0 credits.
- **With your SERPSpur account:** on-demand TAI™ traffic checks, domain traffic, backlinks and Google keyword metrics.

| Browser | Install |
| :--- | :--- |
| Chrome, Brave, Arc, Vivaldi, Opera | [Chrome Web Store](https://chromewebstore.google.com/detail/serpspur-seo-tai-forensic/ddcdcodpipchmgabiofakfkfbnflcgpb) |
| Microsoft Edge | [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/serpspur-seo-tai%E2%84%A2-foren/ljmjlelpeijdnfnpdajfaohacgejkahh) |
| Mozilla Firefox (140+) | [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/serpspur-seo-tai-toolbar/) |

It uses the same credit balance as the API. It shows every credit cost before you click, and SERPSpur's server enforces your daily credit cap.

Install steps, permissions, what is sent and when, updating and release notes are in **[`docs/browser-extension.md`](./docs/browser-extension.md)**.

---

## 60-Second Quickstart

### 1. Test Free Immediately (0 Credits — No Account Required)
Pass `mode=sandbox` with the public demo token `ss_live_sandbox_demo` to inspect real JSON payloads at **0 credits**:

```bash
curl -X GET "https://serpspur.com/api/v1/keywords?keyword=seo+audit+tool&country=us&mode=sandbox" \
  -H "Authorization: Bearer ss_live_sandbox_demo" \
  -H "Accept: application/json"
```

### 2. Authenticate in Production (3 Supported Methods)
Live and saved data need a **paid account**: any [plan](https://serpspur.com/pricing/) or one credit pack from $10. Calls with a key of a free account return `402 paid_plan_required` and cost nothing; `mode=sandbox` stays open to everyone.

Generate your personal `ss_live_...` API key inside the [SERPSpur Developer Portal](https://serpspur.com/api-docs/) (supports per-key scopes, IP CIDR whitelisting, and daily credit guardrails):

```bash
# Method 1: Bearer Token (Recommended)
curl -X GET "https://serpspur.com/api/v1/account" \
  -H "Authorization: Bearer ss_live_YOUR_API_KEY"

# Method 2: X-API-Key Header
curl -X GET "https://serpspur.com/api/v1/account" \
  -H "X-API-Key: ss_live_YOUR_API_KEY"

# Method 3: HTTP Basic Auth (Account Email + ss_live_ Key)
curl -u "developer@yourcompany.com:ss_live_YOUR_API_KEY" \
  "https://serpspur.com/api/v1/account"
```

---

## Complete Endpoint Reference (All 24 Endpoints)

| Method | Endpoint | Credit Cost | Vault Cache | Documentation |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/account` | `0 Cr` (Free) | Live state | [Auth & Quotas](./docs/authentication-and-quotas.md#get-apiv1account) |
| `GET` | `/api/v1/openapi.json` | `0 Cr` (Public) | 1h HTTP | [Auth & Quotas](./docs/authentication-and-quotas.md#get-apiv1openapijson) |
| `GET` | `/api/v1/audit` | `1 Cr` Vault · `5 Cr` Live · `10 Cr` Deep (+30 links) | 24h Vault | [Site Audit API](./docs/site-audit-api.md#get-apiv1audit) |
| `POST` | `/api/v1/audit/crawl` | `1 Cr` / crawled page *(unused auto-refunded)* | Permanent archive | [Site Audit API](./docs/site-audit-api.md#post-apiv1auditcrawl) |
| `GET` | `/api/v1/audit/crawl/{job_id}` | `0 Cr` *(JSON poll & CSV stream)* | Permanent archive | [Site Audit API](./docs/site-audit-api.md#get-apiv1auditcrawljob_id) |
| `GET` | `/api/v1/audit/crawls` | `0 Cr` (Task history) | Live history | [Site Audit API](./docs/site-audit-api.md#get-apiv1auditcrawls) |
| `POST` | `/api/v1/audit/batch` | `1 Cr` / hit *(0 Cr misses, up to 50 URLs)* | 24h Vault | [Site Audit API](./docs/site-audit-api.md#post-apiv1auditbatch) |
| `GET` | `/api/v1/backlinks` | `3 Cr` Vault · `40 Cr` Summary · `135 Cr` P1 1K · `100 Cr` P2+ 1K | 30d Vault | [Backlinks API](./docs/backlinks-api.md#get-apiv1backlinks) |
| `POST` | `/api/v1/backlinks/gap` | `125 Cr` / competitor + `150 Cr` per 1,000 websites (1–4 competitors) | Live | [Backlinks API](./docs/backlinks-api.md#post-apiv1backlinksgap) |
| `POST` | `/api/v1/backlinks/batch` | `3 Cr` / hit *(0 Cr misses, up to 50 domains)* | 30d Vault | [Backlinks API](./docs/backlinks-api.md#post-apiv1backlinksbatch) |
| `GET` | `/api/v1/keywords` | `2 Cr` Vault · `15–52 Cr` Live (Depth `0–4`) | 30d Vault | [Keyword Research API](./docs/keyword-research-api.md#get-apiv1keywords) |
| `POST` | `/api/v1/keywords/batch` | `16 Cr` / hit *(0 Cr misses; 50 Vault / 10 Live)* | 30d Vault | [Keyword Research API](./docs/keyword-research-api.md#post-apiv1keywordsbatch) |
| `GET` | `/api/v1/keywords/golden` | `5 Cr` / call | Daily / Weekly | [Keyword Research API](./docs/keyword-research-api.md#get-apiv1keywordsgolden) |
| `GET` | `/api/v1/serp` | `1 Cr` Vault · **`5 Cr` base Live** (`d=10`, +[surcharges](./docs/serp-api.md#dynamic-live-credit-surcharges--google-search-operators)) | 24h Vault | [7-Engine SERP API](./docs/serp-api.md#get-apiv1serp) |
| `POST` | `/api/v1/serp/multi` | `4 Cr` base / live eng (`1 Cr` cached, `d=10`, 1–7 engines) | 24h Hybrid | [7-Engine SERP API](./docs/serp-api.md#post-apiv1serpmulti) |
| `GET` | `/api/v1/ai-mentions` | `6 Cr` Vault · `125 Cr` Single · `250 Cr` Dual LLM | 30d Vault | [AI Mentions API](./docs/ai-mentions-geo-api.md#get-apiv1ai-mentions) |
| `POST` | `/api/v1/ai-mentions/batch` | `6 Cr` / hit *(0 Cr misses, up to 50 domains)* | 30d Vault | [AI Mentions API](./docs/ai-mentions-geo-api.md#post-apiv1ai-mentionsbatch) |
| `GET` | `/api/v1/domain` | `2 Cr` Vault · `18 Cr` Live Global | 30d Vault | [Domain Explorer API](./docs/domain-explorer-api.md#get-apiv1domain) |
| `POST` | `/api/v1/domain/batch` | `2 Cr` / hit *(0 Cr misses, up to 50 domains)* | 30d Vault | [Domain Explorer API](./docs/domain-explorer-api.md#post-apiv1domainbatch) |
| `GET` | `/api/v1/tai` | `5 Cr` Vault · `110 Cr` Live Deep Forensics | 90d Vault | [TAI™ Forensics API](./docs/tai-forensics-api.md#get-apiv1tai) |
| `POST` | `/api/v1/tai/batch` | `5 Cr` / hit *(0 Cr misses, up to 50 domains)* | 90d Vault | [TAI™ Forensics API](./docs/tai-forensics-api.md#post-apiv1taibatch) |
| `POST` | `/api/v1/mcp` | `0 Cr` handshake / saved projects; tool-specific REST cost | Underlying tool | [MCP Server Guide](./docs/mcp-server.md) |
| `POST` | `/api/v1/oauth/register` | `0 Cr` (RFC 7591 dynamic client registration) | Live state | [MCP Server Guide](./docs/mcp-server.md#option-b-oauth-21--pkce-s256-full-protocol-flow) |
| `POST` | `/api/v1/oauth/token` | `0 Cr` (PKCE `S256` code exchange → revocable key) | Live state | [MCP Server Guide](./docs/mcp-server.md#option-b-oauth-21--pkce-s256-full-protocol-flow) |

---

## Pricing, Rollover Credits & Rate Limits

Unused credits **never expire** and stack seamlessly across one-time PAYG packs and Monthly Developer API subscriptions. Estimate your exact stack cost with the [Interactive SERPSpur API Cost Calculator](https://serpspur.com/api-docs/pricing-calculator/) or see [Credits & Vault Caching](./docs/credits-and-vault-caching.md).

| Plan / Pack | Type | Credits Included | Price (USD) | Effective RPM |
| :--- | :--- | ---: | ---: | ---: |
| **PAYG Top-Up Pack** | One-time (never expires) | 2,500 Cr | $10 | 30 req/min |
| **PAYG Freelancer Pack** | One-time (never expires) | 15,000 Cr | $40 | 30 req/min |
| **PAYG Agency Pack** | One-time (never expires) | 70,000 Cr | $120 | 30 req/min |
| **API Starter** | Monthly (stackable, rolls over) | 25,000 Cr / mo | $49 / mo | 60 req/min |
| **API Scale** | Monthly (stackable, rolls over) | 70,000 Cr / mo | $120 / mo | 120 req/min |
| **API Enterprise** | Monthly (stackable, rolls over) | 200,000 Cr / mo | $340 / mo | 300 req/min |

---

## Postman, OpenAPI 3.1 & Code Examples

- **MCP `stdio` Bridge, Docker & Registry Manifest:**
  - [mcp/](./mcp/) — Zero-dependency Node.js 18+ `stdio` ↔ Streamable HTTP bridge (one file), [Dockerfile](./mcp/Dockerfile) & [server.json](./mcp/server.json)
  - [docs/mcp-server.md](./docs/mcp-server.md) — Complete MCP protocol reference, 10 AI client configurations & OAuth 2.1 guide
- **OpenAPI 3.1 Specifications:**
  - [openapi.yaml](./openapi.yaml) — YAML 1.2 specification for Swagger UI, Redoc, Mintlify, or SDK generators
  - [openapi.json](./openapi.json) — JSON specification synced with `https://serpspur.com/api/v1/openapi.json`
- **Postman Collection (v2.1):**
  - [postman/SERPSpur_API_v3.postman_collection.json](./postman/SERPSpur_API_v3.postman_collection.json) — 21 REST requests organized in 8 folders
  - [postman/SERPSpur_Environment.postman_environment.json](./postman/SERPSpur_Environment.postman_environment.json) — Pre-configured Sandbox & Production environment variables
- **Runnable Code Examples:**
  - **cURL:** [examples/curl/all-endpoints.sh](./examples/curl/all-endpoints.sh)
  - **Node.js (18+ native `fetch`):**
    - [examples/nodejs/quickstart.js](./examples/nodejs/quickstart.js) — Multi-API quickstart & billing header telemetry
    - [examples/nodejs/async-site-crawl.js](./examples/nodejs/async-site-crawl.js) — Dispatch 100-page crawl, poll status & save CSV
    - [examples/nodejs/backlinks-cursor-export.js](./examples/nodejs/backlinks-cursor-export.js) — Unlimited cursor pagination stream past 10K links
  - **Python (`requests`):**
    - [examples/python/quickstart.py](./examples/python/quickstart.py) — Multi-API quickstart across all core SEO & AI endpoints
    - [examples/python/async_site_crawl.py](./examples/python/async_site_crawl.py) — Async crawl dispatcher, `Retry-After` backoff & CSV export
  - **PHP (native `cURL`):**
    - [examples/php/quickstart.php](./examples/php/quickstart.php) — Lightweight zero-dependency `SERPSpurClient` wrapper & examples

---

## Support & Links

- **Developer Portal & API Keys:** https://serpspur.com/api-docs/
- **Full Documentation Hub:** https://serpspur.com/api-docs/reference/
- **Technical Support:** https://serpspur.com/contact-us/
- **Status & Telemetry:** https://serpspur.com/system-status/
- **Browser Extension:** https://serpspur.com/browser-extension/ ([guide](./docs/browser-extension.md))
