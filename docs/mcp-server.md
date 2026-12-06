# SERPSpur Model Context Protocol (MCP) Server

> **AI Agent & LLM Integration** · `LIVE | Streamable HTTP + OAuth 2.1 + stdio` · **24 Tools · 4 Prompts · 2 Resources**  
> Interactive Portal & Live Handshake Tester: [serpspur.com/api-docs/?tab=mcp](https://serpspur.com/api-docs/?tab=mcp) · Web Reference: [serpspur.com/api-docs/mcp-server/](https://serpspur.com/api-docs/mcp-server/)

Connect **Claude.ai, ChatGPT, Claude Code, Claude Desktop, Cursor, VS Code Copilot, Windsurf, Antigravity, n8n**, and custom AI agents directly to all **7 SERPSpur SEO & AI Intelligence APIs** plus **read-only access to your saved SERPSpur site audit projects** — over one unified, rollover-credit wallet with Vault-first caching, per-key scopes, and daily credit guardrails.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Endpoints & Transport Spec](#endpoints--transport-spec)
3. [Quick Start by Client](#quick-start-by-client)
4. [Authentication: OAuth 2.1 + PKCE vs. API Keys](#authentication-oauth-21--pkce-vs-api-keys)
5. [Complete 24-Tool Reference](#complete-24-tool-reference)
6. [Built-In Workflow Prompts (4)](#built-in-workflow-prompts-4)
7. [Built-In Documentation Resources (2)](#built-in-documentation-resources-2)
8. [Zero-Credit Sandbox Mode](#zero-credit-sandbox-mode)
9. [AI-Agent Credit Safety & Guardrails](#ai-agent-credit-safety--guardrails)
10. [Local stdio Bridge (`@serpspur/mcp`)](#local-stdio-bridge-serpspurmcp)
11. [Raw JSON-RPC 2.0 Examples (`curl`)](#raw-json-rpc-20-examples-curl)
12. [Error Codes & Troubleshooting](#error-codes--troubleshooting)
13. [Security & Compliance](#security--compliance)

---

## Architecture Overview

```mermaid
flowchart LR
    C1["Claude.ai / ChatGPT"] -->|"OAuth 2.1 + PKCE (S256)"| OA["/api/v1/oauth/*"]
    C1 -->|"Streamable HTTP (Bearer)"| MCP["POST /api/v1/mcp"]
    C2["Cursor / Claude Code / VS Code / Windsurf"] -->|"Streamable HTTP (Bearer / X-API-Key)"| MCP
    C3["Claude Desktop (stdio)"] -->|"JSON-RPC over stdin/stdout"| BR["npx @serpspur/mcp"]
    BR -->|"Streamable HTTP"| MCP
    OA -->|"Mints scoped revocable token"| KEYS["wp_blc_developer_api_keys"]
    MCP -->|"SHA-256 auth + scope + cap check"| KEYS
    MCP -->|"In-process WP REST dispatch"| GW["7 SEO & AI APIs (20 Tools)"]
    MCP -->|"Owner / team-share SQL (0 Cr)"| DB["Saved Audit Projects (4 Tools)"]
    GW -->|"Atomic deduction + audit log"| WALLET["Rollover Credit Wallet"]
```

- **Zero duplicate billing logic:** Every paid tool executes through the exact same `SerpSpur_Universal_API_Gateway` atomic deduction, rate-limit, concurrency-slot, and Vault cache layer as the REST API.
- **Unified revocation:** OAuth 2.1 connections (`Claude.ai`, `ChatGPT`, etc.) appear right inside your standard **API Credentials & Keys** table at [serpspur.com/api-docs/](https://serpspur.com/api-docs/) labeled `MCP OAuth: <Client Name>`. Pause or revoke any AI client with one click.

---

## Endpoints & Transport Spec

| Purpose | Method & URL | Standard |
| :--- | :--- | :--- |
| **Remote MCP Endpoint** | `POST https://serpspur.com/api/v1/mcp` *(alias: `POST https://serpspur.com/mcp`)* | MCP Streamable HTTP (stateless JSON-RPC 2.0) |
| **Protected Resource Metadata** | `GET https://serpspur.com/.well-known/oauth-protected-resource` | RFC 9728 |
| **Authorization Server Metadata** | `GET https://serpspur.com/.well-known/oauth-authorization-server` | RFC 8414 |
| **Dynamic Client Registration** | `POST https://serpspur.com/api/v1/oauth/register` | RFC 7591 (`25 req/hr` per IP) |
| **OAuth Authorization / Consent** | `GET/POST https://serpspur.com/api/v1/oauth/authorize` | OAuth 2.1 + PKCE (`S256`) |
| **OAuth Token Exchange** | `POST https://serpspur.com/api/v1/oauth/token` | OAuth 2.1 + RFC 7636 |
| **OAuth Token Revocation** | `POST https://serpspur.com/api/v1/oauth/revoke` | RFC 7009 |

### Transport Details
- **Supported `MCP-Protocol-Version` values:** `2025-06-18` (default), `2025-03-26`, `2024-11-05`.
- **Supported JSON-RPC methods:** `initialize`, `notifications/initialized`, `ping`, `tools/list`, `tools/call`, `prompts/list`, `prompts/get`, `resources/list`, `resources/read`.
- **HTTP method semantics:**
  - `POST` → JSON-RPC 2.0 response (`200 OK`, `application/json`), or `202 Accepted` with empty body for `notifications/*`.
  - `GET` → `405 Method Not Allowed` with `Allow: POST, DELETE, OPTIONS` and server discovery metadata (standard stateless Streamable HTTP behavior).
  - `DELETE` → `204 No Content` (stateless session teardown).
  - `OPTIONS` → `204 No Content` with CORS headers.
- **Unauthenticated `POST`:** Returns `HTTP 401 Unauthorized` with:
  ```http
  WWW-Authenticate: Bearer realm="SERPSpur MCP", resource_metadata="https://serpspur.com/.well-known/oauth-protected-resource"
  ```
- **Response Telemetry Headers:** `MCP-Protocol-Version`, `X-SerpSpur-Credits-Deducted`, `X-SerpSpur-Credits-Remaining`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`.

---

## Quick Start by Client

> **First time?** Generate a dedicated MCP key with a recommended `500 Cr/day` guardrail at **[serpspur.com/api-docs/?tab=mcp](https://serpspur.com/api-docs/?tab=mcp)** — or test immediately with **`ss_live_sandbox_demo`** (0 credits, read-only mock data).

### 1. Claude.ai & ChatGPT (1-Click OAuth 2.1 — No API Key Needed)

1. Open **Settings → Connectors → Add Custom Connector** (or **Apps / MCP Connectors**).
2. Enter **Server URL:** `https://serpspur.com/api/v1/mcp`
3. Click **Connect**. Your browser redirects to SERPSpur.
4. Sign in with your **6-digit passwordless OTP email code**.
5. On the consent screen, select the **tool scopes** you want to allow and set a **Daily AI-Agent Credit Guardrail** (default: `500 Cr/day`).
6. Click **Approve & Connect**.

### 2. Claude Code (CLI)

```bash
claude mcp add --transport http serpspur "https://serpspur.com/api/v1/mcp" \
  --header "Authorization: Bearer ss_live_YOUR_API_KEY"
```

Add `--scope user` to enable SERPSpur across all local repositories.

### 3. Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "serpspur": {
      "url": "https://serpspur.com/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer ss_live_YOUR_API_KEY"
      }
    }
  }
}
```

### 4. VS Code (GitHub Copilot Agent Mode)

Add to `.vscode/mcp.json` in your workspace:

```json
{
  "servers": {
    "serpspur": {
      "type": "http",
      "url": "https://serpspur.com/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer ss_live_YOUR_API_KEY"
      }
    }
  }
}
```

### 5. Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "serpspur": {
      "serverUrl": "https://serpspur.com/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer ss_live_YOUR_API_KEY"
      }
    }
  }
}
```

### 6. Claude Desktop (`stdio` via `@serpspur/mcp`)

Add to `claude_desktop_config.json`:
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "serpspur": {
      "command": "npx",
      "args": ["-y", "@serpspur/mcp"],
      "env": {
        "SERPSPUR_API_KEY": "ss_live_YOUR_API_KEY"
      }
    }
  }
}
```

*(If running directly from a cloned copy of this repo without npm, set `"command": "node"` and `"args": ["/path/to/SERPSpur/mcp/bin/serpspur-mcp.js"]`.)*

### 7. Antigravity / n8n / Generic Streamable HTTP Client

```json
{
  "mcpServers": {
    "serpspur": {
      "transport": "http",
      "url": "https://serpspur.com/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer ss_live_YOUR_API_KEY"
      }
    }
  }
}
```

---

## Authentication: OAuth 2.1 + PKCE vs. API Keys

### Option A: API Key Header (Static / Developer Workflows)

Pass your `ss_live_...` key using any of the 3 supported methods:
- **Bearer Token (recommended):** `Authorization: Bearer ss_live_...`
- **Dedicated Header:** `X-API-Key: ss_live_...`
- **HTTP Basic Auth:** `email@example.com:ss_live_...`

### Option B: OAuth 2.1 + PKCE (`S256`) Full Protocol Flow

```mermaid
sequenceDiagram
    participant Client as MCP Client
    participant MCP as SERPSpur /api/v1/mcp
    participant Auth as SERPSpur OAuth 2.1
    participant User as User Browser

    Client->>MCP: POST /api/v1/mcp (unauthenticated)
    MCP-->>Client: 401 + WWW-Authenticate: Bearer resource_metadata="..."
    Client->>Auth: GET /.well-known/oauth-protected-resource
    Client->>Auth: GET /.well-known/oauth-authorization-server
    Client->>Auth: POST /api/v1/oauth/register { client_name, redirect_uris }
    Auth-->>Client: 201 { client_id }
    Client->>User: Open /api/v1/oauth/authorize?response_type=code&code_challenge=...&code_challenge_method=S256
    User->>Auth: Log in (6-digit OTP) & pick scopes + daily credit cap
    Auth-->>Client: 302 redirect_uri?code=sp_code_...&state=...
    Client->>Auth: POST /api/v1/oauth/token { grant_type, code, client_id, redirect_uri, code_verifier }
    Auth-->>Client: 200 { access_token: "ss_live_...", token_type: "Bearer", scope }
    Client->>MCP: POST /api/v1/mcp (Authorization: Bearer ss_live_...)
```

#### Available Scopes

| Scope | Grants Access To |
| :--- | :--- |
| `all` | All 24 tools (7 SEO/AI APIs + saved projects) |
| `rank_tracker` *(alias: `serp`)* | `serpspur_check_serp`, `serpspur_check_serp_multi` |
| `keywords` | `serpspur_research_keyword`, `serpspur_batch_keywords`, `serpspur_golden_keywords` |
| `site_audit` *(alias: `audit`)* | `serpspur_audit_url`, `serpspur_batch_audit`, `serpspur_start_site_crawl`, `serpspur_get_crawl_status`, `serpspur_list_crawls` |
| `backlinks` | `serpspur_get_backlinks`, `serpspur_backlink_gap`, `serpspur_batch_backlinks` |
| `domain` | `serpspur_check_domain_traffic`, `serpspur_batch_domain_traffic` |
| `tai` | `serpspur_check_tai_score`, `serpspur_batch_tai_scores` |
| `ai_mentions` | `serpspur_check_ai_mentions`, `serpspur_batch_ai_mentions` |
| `projects` | 4 free read-only saved dashboard project tools (`0 Cr`) |

> **`tools/list` is scope-filtered:** If you create a key scoped strictly to `["tai", "projects"]`, the AI client only sees `serpspur_get_account`, the 2 TAI™ tools, and the 4 saved project tools. Legacy full-access keys with all 7 core API scopes automatically include read-only `projects` access.

#### Redirect URI Policy
- Allowed: `https://` URIs, RFC 8252 loopback URIs (`http://127.0.0.1`, `http://localhost`, `http://[::1]` with ephemeral port tolerance), and safe desktop URI schemes (e.g. `cursor://`, `vscode://`).
- Rejected: non-loopback `http://`, fragments (`#`), `javascript:`, `data:`, `file:`, `vbscript:`.

#### Token Revocation (RFC 7009)

```bash
curl -X POST "https://serpspur.com/api/v1/oauth/revoke" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "token=ss_live_TOKEN_TO_REVOKE"
```

---

## Complete 24-Tool Reference

*All tool descriptions returned by `tools/list` inject live credit costs dynamically from WordPress options so agents always see current pricing. Errors (`4xx`/`5xx`), batch vault misses, and `mode="sandbox"` calls always charge **0 credits**.*

### Account (1 Tool)

| Tool | Scope | Default Mode | Credit Cost | Annotations |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_get_account` | Any active key | `live` | **0 Cr** | `readOnly`, `idempotent` |

### 7-Engine SERP API (2 Tools · 24h Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_check_serp` | `rank_tracker` | `auto` (`depth=10`) | `3 Cr` Vault · `15 Cr` Live | `keyword` *(req)*, `engine`, `location` *(name or ISO-2)*, `language` *(ISO-2 or full name)*, `device`, `domain`, `depth` (10–100), `ai_overview` (`inline`\|`full`), `exact`, `mode` |
| `serpspur_check_serp_multi` | `rank_tracker` | `auto` | `3 Cr` cached · `10 Cr` / live eng | `keyword` *(req)*, `domain`, `engines[]` (1–7), `location`, `language`, `mode` |

### Keyword Research API (3 Tools · 30-Day Vault · `<= 1 month` Freshness)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_research_keyword` | `keywords` | `lite` (`depth=1`) | `5 Cr` Vault · `15–50 Cr` by depth | `keyword` *(req)*, `country`, `language`, `depth` (0–4), `mode` |
| `serpspur_batch_keywords` | `keywords` | `vault` | `5–18 Cr` / hit (`0` miss) | `keywords[]` *(req, max 50 vault / 10 live)*, `country`, `language`, `mode` |
| `serpspur_golden_keywords` | `keywords` | `live` | `5 Cr` | `period` (`daily`\|`weekly`), `limit` (1–50), `mode` |

### Technical Site Audit & Async Crawl API (5 Tools · 24h Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_audit_url` | `site_audit` | `auto` | `3 Cr` Vault · `10 Cr` Std · `20 Cr` Deep | `url` *(req)*, `device`, `detail` (`standard`\|`full`), `check_links` (0\|1), `mode` |
| `serpspur_batch_audit` | `site_audit` | `vault` | `3 Cr` / hit (`0` miss) | `urls[]` *(req, max 50)*, `mode` |
| `serpspur_start_site_crawl` | `site_audit` | `live` | `2 Cr` / crawled page *(unused refunded)* | `url` *(req)*, `max_pages` (5–100), `device`, `mode` |
| `serpspur_get_crawl_status` | `site_audit` | read | **0 Cr** | `job_id` *(req)*, `page`, `per_page` (1–50), `mode` |
| `serpspur_list_crawls` | `site_audit` | read | **0 Cr** | `limit` (1–50), `mode` |

### Backlinks & Competitor Gap API (3 Tools · 30-Day Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_get_backlinks` | `backlinks` | `auto` | `8 Cr` Vault · `30 Cr` Summary · `60+ Cr` Links | `domain` *(req)*, `include_links` (0\|1), `limit` (1–100, default 25), `dofollow_only`, `one_per_domain`, `mode` |
| `serpspur_backlink_gap` | `backlinks` | `live` | `30 Cr` | `target` *(req)*, `competitors[]` *(req, 1–4)*, `limit` (1–100), `mode` |
| `serpspur_batch_backlinks` | `backlinks` | `vault` | `8 Cr` / hit (`0` miss) | `domains[]` *(req, max 50)*, `mode` |

### Domain Explorer API (2 Tools · 30-Day Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_check_domain_traffic` | `domain` | `auto` | `5 Cr` Vault · `20 Cr` Live | `domain` *(req)*, `mode` |
| `serpspur_batch_domain_traffic` | `domain` | `vault` | `5 Cr` / hit (`0` miss) | `domains[]` *(req, max 50)*, `mode` |

### TAI™ Bot Traffic Forensics API (2 Tools · 90-Day Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_check_tai_score` | `tai` | `auto` | `10 Cr` Vault · `110 Cr` Live | `domain` *(req)*, `mode` |
| `serpspur_batch_tai_scores` | `tai` | `vault` | `10 Cr` / hit (`0` miss) | `domains[]` *(req, max 50)*, `mode` |

### AI Mentions & GEO Visibility API (2 Tools · 30-Day Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_check_ai_mentions` | `ai_mentions` | `auto` | `15 Cr` Vault · `125 Cr` 1-eng · `245 Cr` both | `domain` *(req)*, `engine` (`google`\|`chat_gpt`\|`both`), `country`, `mode` |
| `serpspur_batch_ai_mentions` | `ai_mentions` | `vault` | `15 Cr` / hit (`0` miss) | `domains[]` *(req, max 50)*, `mode` |

### Saved Dashboard Projects (4 Read-Only Tools · Free `0 Cr`)

Strictly scoped to projects you **own** or have **team-share access** to (`wp_blc_project_shares`).

| Tool | Scope | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- |
| `serpspur_list_projects` | `projects` | **0 Cr** | `search`, `limit` (1–100, default 25) |
| `serpspur_get_project_summary` | `projects` | **0 Cr** | `project_id` *(req)* |
| `serpspur_get_project_broken_links` | `projects` | **0 Cr** | `project_id` *(req)*, `link_type` (`all`\|`internal`\|`external`), `status_code`, `search`, `page`, `limit` (1–100) |
| `serpspur_get_project_tracked_keywords` | `projects` | **0 Cr** | `project_id` *(req)*, `source` (`tracked`\|`ranked`), `search`, `limit` (1–100) |

---

## Built-In Workflow Prompts (4)

MCP clients that support slash prompts (`prompts/list`, `prompts/get`) expose 4 ready-made SEO playbooks:

| Prompt | Arguments | Workflow |
| :--- | :--- | :--- |
| `full_seo_teardown` | `domain` *(req)* | Account check → Domain Traffic → Backlinks summary → Single-URL Audit → TAI™ Vault lookup → Top 5 fixes |
| `vet_link_prospect` | `domains` *(req, CSV)* | Batch TAI™ Vault + Batch Backlinks Vault + Batch Domain Traffic Vault → Approve / Caution / Reject table |
| `find_golden_keywords` | `keyword` *(req)*, `country` | Seed cluster research → Weekly Golden Gems → Google SERP analysis on #1 opportunity |
| `omnichannel_rank_check` | `keyword` *(req)*, `domain` *(req)*, `location` | 4-engine parallel SERP (`google`, `bing`, `yahoo`, `youtube`) + AI Mentions Vault visibility check |

---

## Built-In Documentation Resources (2)

| URI | MIME Type | Cost | Contents |
| :--- | :--- | :--- | :--- |
| `serpspur://docs/pricing` | `application/json` | **0 Cr** | Live dynamic credit cost map across all 7 APIs & exact Vault TTLs |
| `serpspur://docs/openapi` | `application/json` | **0 Cr** | Live OpenAPI 3.1.0 specification JSON |

---

## Zero-Credit Sandbox Mode

Authenticate with the public key **`ss_live_sandbox_demo`** to verify handshakes, schema parsing, and multi-tool prompts without an account or wallet spend:
- All 20 API tools automatically default to `mode="sandbox"` (**0 credits**).
- Requesting `mode="live"` or calling the 4 private `projects` tools with `ss_live_sandbox_demo` returns a clear `403` message (`isError: true`).

---

## AI-Agent Credit Safety & Guardrails

1. **Daily Spend Caps:** Every OAuth consent screen and MCP key generator defaults to **`500 Credits / day`** (configurable from `250 Cr/day` to Unlimited). Hitting the cap returns HTTP `429` (`key_daily_cap_reached`) with `0` extra charges.
2. **Vault-First Defaults:** Single-item tools default to `mode="auto"` (checks Vault first before running a live scan). Batch tools default to `mode="vault"` (`0 Cr` for uncached misses).
3. **Dynamic Cost Labels:** High-cost live scans (`serpspur_check_tai_score`, `serpspur_check_ai_mentions`) explicitly state their credit cost inside the tool description so agents ask before running uncached live scans.
4. **LLM Context Hygiene:** Tool outputs larger than **60 KB** are cleanly truncated with a notice instructing the agent to narrow `limit`, `depth`, or `detail`.
5. **Audit Trail:** All API tool calls and read-only project reads log directly into `blc_developer_api_logs`, visible in your [Request Telemetry Logs](https://serpspur.com/api-docs/?tab=logs) and [Credit History](https://serpspur.com/credit-history/?tab=api).

---

## Local stdio Bridge (`@serpspur/mcp`)

Source lives in [`./mcp/`](../mcp/). It is a **zero-dependency Node.js 18+ ESM CLI** (~180 lines) using native `fetch` that bridges newline-delimited JSON-RPC over `stdin`/`stdout` to `https://serpspur.com/api/v1/mcp`.

- Test locally in sandbox mode:
  ```bash
  echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18"}}' \
    | node ./mcp/bin/serpspur-mcp.js --sandbox
  ```
- Registry manifest for the Official MCP Registry / Smithery: [`./mcp/server.json`](../mcp/server.json).

---

## Raw JSON-RPC 2.0 Examples (`curl`)

### Initialize Handshake
```bash
curl -sS -X POST "https://serpspur.com/api/v1/mcp" \
  -H "Authorization: Bearer ss_live_sandbox_demo" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2025-06-18",
      "clientInfo": { "name": "curl-test", "version": "1.0.0" },
      "capabilities": {}
    }
  }'
```

### List Available Tools (Scope-Filtered)
```bash
curl -sS -X POST "https://serpspur.com/api/v1/mcp" \
  -H "Authorization: Bearer ss_live_sandbox_demo" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'
```

### Call a Tool (`serpspur_check_serp`)
```bash
curl -sS -X POST "https://serpspur.com/api/v1/mcp" \
  -H "Authorization: Bearer ss_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 3,
    "method": "tools/call",
    "params": {
      "name": "serpspur_check_serp",
      "arguments": {
        "keyword": "seo audit tool",
        "engine": "google",
        "location": "us",
        "language": "en",
        "depth": 10,
        "domain": "serpspur.com",
        "mode": "auto"
      }
    }
  }'
```

---

## Error Codes & Troubleshooting

| Code / HTTP | Meaning | Credits Charged | Resolution |
| :--- | :--- | :---: | :--- |
| HTTP `401` (`-32001`) | Missing, invalid, or revoked key/token | `0 Cr` | Follow `WWW-Authenticate` OAuth 2.1 flow or verify `Authorization: Bearer ss_live_...` |
| HTTP `403` (`-32001`) | Key paused/suspended, IP not whitelisted, or demo key used for `live` | `0 Cr` | Resume key or add client IP in `/api-docs/` |
| HTTP `405` | Sent `GET /api/v1/mcp` | `0 Cr` | Use `POST` for stateless Streamable HTTP JSON-RPC |
| `-32700` (HTTP `400`) | Malformed JSON or missing string `method` | `0 Cr` | Validate JSON-RPC 2.0 body & `Content-Type: application/json` |
| `-32601` | Unknown JSON-RPC method | `0 Cr` | Use standard MCP methods (`initialize`, `tools/list`, `tools/call`, etc.) |
| `-32602` | Unknown tool/prompt name or invalid params | `0 Cr` | Call `tools/list` to inspect exact tool names & schemas |
| `isError: true` (`402`) | Insufficient wallet credits | `0 Cr` | Top up never-expiring PAYG credits at [serpspur.com/pricing/?tab=api](https://serpspur.com/pricing/?tab=api) |
| `isError: true` (`403`) | Tool requires a scope not granted to this key | `0 Cr` | Re-authorize OAuth or create a key with the needed scope |
| `isError: true` (`429`) | Daily cap, RPM, burst, or live-concurrency limit reached | `0 Cr` | Retry after backoff or raise key's daily credit cap in `/api-docs/` |

---

## Security & Compliance

- API keys and OAuth tokens are stored strictly as **one-way SHA-256 hashes** (`wp_blc_developer_api_keys`). Raw keys are displayed once at creation and never retrievable again.
- OAuth 2.1 enforces mandatory **PKCE `S256`** (`hash_equals()`), **10-minute single-use authorization codes** claimed atomically (`UPDATE ... WHERE used_at IS NULL`), WP nonce CSRF protection, and `X-Frame-Options: DENY` on the consent page.
- Saved project tools enforce strict owner / `wp_blc_project_shares` / admin authorization on every query and never expose other users' private projects.
- All outgoing audit/live inspection endpoints reject private/loopback/metadata IP ranges (SSRF protection).

---

← [Back to SERPSpur API Overview](../README.md) · [Interactive MCP Portal](https://serpspur.com/api-docs/?tab=mcp) · [stdio Bridge Package](../mcp/README.md) · [OpenAPI 3.1 Spec](../openapi.yaml)
