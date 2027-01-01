# SERPSpur Model Context Protocol (MCP) Server

> **AI Agent & LLM Integration** · `LIVE | Streamable HTTP + OAuth 2.1 + stdio + Docker` · **24 Tools · 4 Prompts · 2 Resources**  
> Interactive Portal & Live Handshake Tester: [serpspur.com/api-docs/?tab=mcp](https://serpspur.com/api-docs/?tab=mcp) · Web Reference: [serpspur.com/api-docs/mcp-server/](https://serpspur.com/api-docs/mcp-server/)

Connect **any MCP-compatible AI tool** — including **Claude (Web & Desktop), ChatGPT, Claude Code, Cursor, Gemini CLI, OpenAI Codex CLI, VS Code Copilot, Windsurf, Docker, Antigravity, n8n, Make, Zapier, LangChain, Cline, Zed**, and custom agents — directly to all **7 SERPSpur SEO & AI Intelligence APIs** plus **read-only access to your saved SERPSpur site audit projects** over one unified, rollover-credit wallet with Vault-first caching, per-key scopes, and daily credit guardrails.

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
10. [Local stdio Bridge](#local-stdio-bridge)
11. [Raw JSON-RPC 2.0 Examples (`curl`)](#raw-json-rpc-20-examples-curl)
12. [Error Codes & Troubleshooting](#error-codes--troubleshooting)
13. [Security & Compliance](#security--compliance)

---

## Architecture Overview

```mermaid
flowchart LR
    C1["Claude / ChatGPT / Cursor OAuth"] -->|"OAuth 2.1 + PKCE (S256)"| OA["/api/v1/oauth/*"]
    C1 -->|"Streamable HTTP (Bearer)"| MCP["POST /api/v1/mcp"]
    C2["Claude Code / Gemini CLI / Codex CLI / VS Code / Windsurf / n8n"] -->|"Streamable HTTP (Bearer / X-API-Key)"| MCP
    C3["Claude Desktop / Docker / stdio Clients"] -->|"JSON-RPC over stdin/stdout"| BR["Connector file or Docker"]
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

> **Paid accounts:** Connecting an assistant to live data needs a plan or a credit pack (from $10). With the demo key `ss_live_sandbox_demo` every tool answers with sample data, no account needed.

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
  - `GET` → `405 Method Not Allowed` with `Allow: POST, DELETE, OPTIONS` and server discovery metadata (standard stateless Streamable HTTP behavior — **seeing HTTP 405 JSON when opening `https://serpspur.com/api/v1/mcp` in a web browser is expected and confirms the server is live**). Use [serpspur.com/api-docs/?tab=mcp](https://serpspur.com/api-docs/?tab=mcp) for the human-facing interactive setup page.
  - `DELETE` → `204 No Content` (stateless session teardown).
  - `OPTIONS` → `204 No Content` with CORS headers.
- **Unauthenticated `POST`:** Returns `HTTP 401 Unauthorized` with:
  ```http
  WWW-Authenticate: Bearer realm="SERPSpur MCP", resource_metadata="https://serpspur.com/.well-known/oauth-protected-resource"
  ```
- **Response Telemetry Headers:** `MCP-Protocol-Version`, `X-SerpSpur-Credits-Deducted`, `X-SerpSpur-Credits-Remaining`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`.

---

## Quick Start by Client

SERPSpur implements the open **MCP Streamable HTTP** specification (`POST /api/v1/mcp`), so **one endpoint serves every MCP-compatible AI tool** — not just ChatGPT and Claude.

> **First time?** Use the interactive tabbed setup card with 1-click scoped key generation (`500 Cr/day` default guardrail) and live 0-credit handshake tester at **[serpspur.com/api-docs/?tab=mcp](https://serpspur.com/api-docs/?tab=mcp)** — or test immediately with **`ss_live_sandbox_demo`** (0 credits, read-only mock data).

| Client / Platform | Transport | Auth Method | Jump To |
| :--- | :--- | :--- | :--- |
| **Claude (Web & Desktop)** | Streamable HTTP / `stdio` | OAuth 2.1 Connector **or** API Key | [Setup](#1-claude-web--desktop) |
| **ChatGPT** | Streamable HTTP | 1-Click OAuth 2.1 Connector | [Setup](#2-chatgpt-1-click-oauth-21) |
| **Claude Code (CLI)** | Streamable HTTP | API Key Header **or** `/mcp` OAuth | [Setup](#3-claude-code-cli) |
| **Cursor** | Streamable HTTP | API Key Header **or** 1-Click OAuth | [Setup](#4-cursor) |
| **Gemini CLI** | Streamable HTTP (`httpUrl`) | API Key Header | [Setup](#5-gemini-cli) |
| **OpenAI Codex CLI** | Streamable HTTP | Env-Var Bearer Token | [Setup](#6-openai-codex-cli) |
| **VS Code (Copilot Agent)** | Streamable HTTP | API Key Header | [Setup](#7-vs-code-github-copilot-agent-mode) |
| **Windsurf** | Streamable HTTP (`serverUrl`) | API Key Header | [Setup](#8-windsurf) |
| **Docker** | Containerized `stdio` | API Key Env Var / `--sandbox` | [Setup](#9-docker-mcpdockerfile) |
| **Antigravity, n8n, Make, Zapier, LangChain, Cline, Zed, Perplexity** | Streamable HTTP | Bearer / `X-API-Key` / Basic Auth | [Setup](#10-other-clients-antigravity-n8n-make-langchain--generic) |

### 1. Claude (Web & Desktop)

#### Option A: Connectors (1-Click OAuth 2.1 — Recommended, No API Key Needed)

1. Open **Claude.ai** or **Claude Desktop** and go to **Customize → Connectors** (or **Settings → Connectors**).
2. Click **Add custom connector** and paste the SERPSpur MCP HTTP URL:
   ```text
   https://serpspur.com/api/v1/mcp
   ```
3. Click **Connect**. Your browser redirects to SERPSpur — sign in with your **6-digit passwordless OTP email code**.
4. Select your allowed **tool scopes** and **Daily AI-Agent Credit Guardrail** (default: `500 Cr/day`), then click **Approve & Connect**.
5. Start a new chat. Claude will ask for your approval the first time it calls a SERPSpur tool.

#### Option B: Config File (`stdio`, one connector file)

1. Download the [connector file](https://serpspur.com/wp-content/plugins/broken-links-checker/js/serpspur-mcp.mjs?v=1.0.0) and save it in your user folder (requires **Node.js 18+**).
2. Add this to `claude_desktop_config.json`, with the real path to the file (Windows: `C:/Users/YOUR_NAME/serpspur-mcp.mjs`):
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "serpspur": {
      "command": "node",
      "args": ["/Users/YOUR_NAME/serpspur-mcp.mjs"],
      "env": {
        "SERPSPUR_API_KEY": "ss_live_YOUR_API_KEY"
      }
    }
  }
}
```

*(For 0-credit sandbox testing without an account, add `"--sandbox"` as a second entry in `args` and omit `env`. From a cloned copy of this repo use the path to `mcp/bin/serpspur-mcp.js`.)*

### 2. ChatGPT (1-Click OAuth 2.1)

1. Open **ChatGPT** and go to **Settings → Apps & Connectors** *(enable **Developer mode** under Advanced settings if shown)*.
2. Click **Create** / **Add Custom Connector** and paste the SERPSpur MCP URL:
   ```text
   https://serpspur.com/api/v1/mcp
   ```
3. Keep authentication set to **OAuth** and click **Create / Connect**.
4. Sign in to SERPSpur with your **6-digit OTP email code**, choose tool scopes and a daily credit cap (`500 Cr/day` default), and click **Approve**.
5. Enable **SERPSpur** from your chat composer tools menu. Revoke anytime in your **API Credentials & Keys** table at [serpspur.com/api-docs/](https://serpspur.com/api-docs/).

### 3. Claude Code (CLI)

**Option A — API Key (Streamable HTTP):**

```bash
claude mcp add --transport http serpspur "https://serpspur.com/api/v1/mcp" \
  --header "Authorization: Bearer ss_live_YOUR_API_KEY"
```

**Option B — Interactive OAuth 2.1 (No Static Key):**

```bash
claude mcp add --transport http serpspur "https://serpspur.com/api/v1/mcp"
```

Then run `/mcp` inside Claude Code, choose **serpspur**, and authenticate in your browser. Add `--scope user` to enable SERPSpur across all local repositories.

### 4. Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

**Option A — Static API Key:**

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

**Option B — 1-Click OAuth 2.1 (`cursor://` callback supported):**

```json
{
  "mcpServers": {
    "serpspur": {
      "url": "https://serpspur.com/api/v1/mcp"
    }
  }
}
```

Open **Cursor Settings → Tools & MCP** and click **Connect / Needs login** next to `serpspur`.

### 5. Gemini CLI

Add to `~/.gemini/settings.json` (global) or `.gemini/settings.json` (project-level). Use **`httpUrl`** (Gemini CLI reserves `url` for legacy SSE servers) and a `60000` ms timeout for live site audits and multi-engine SERP scans:

```json
{
  "mcpServers": {
    "serpspur": {
      "httpUrl": "https://serpspur.com/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer ss_live_YOUR_API_KEY"
      },
      "timeout": 60000
    }
  }
}
```

Restart Gemini CLI and run `/mcp` to verify all 24 tools loaded.

### 6. OpenAI Codex CLI

**Option A — CLI Command:**

```bash
export SERPSPUR_API_KEY="ss_live_YOUR_API_KEY"
codex mcp add serpspur \
  --url "https://serpspur.com/api/v1/mcp" \
  --bearer-token-env-var SERPSPUR_API_KEY
```

**Option B — `~/.codex/config.toml`** *(shared across Codex CLI, IDE extension, and desktop app)*:

```toml
[mcp_servers.serpspur]
url = "https://serpspur.com/api/v1/mcp"
bearer_token_env_var = "SERPSPUR_API_KEY"
```

> **Note:** `bearer_token_env_var` takes the *name* of the environment variable (`SERPSPUR_API_KEY`), not the raw key string. Verify with `codex mcp list`.

### 7. VS Code (GitHub Copilot Agent Mode)

Add to `.vscode/mcp.json` in your workspace (or user MCP configuration via the Command Palette):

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

Switch Copilot Chat to **Agent** mode and click **Start** above the server block.

### 8. Windsurf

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

### 9. Docker (`mcp/Dockerfile`)

Run the zero-dependency `stdio` bridge inside a lightweight, non-root `node:20-alpine` container without installing Node.js locally:

```bash
# Build directly from GitHub
docker build -t serpspur-mcp https://github.com/rashidmanhas/SERPSpur.git#main:mcp

# Quick 0-credit sandbox test
docker run -i --rm serpspur-mcp --sandbox

# Production run with scoped API key
docker run -i --rm -e SERPSPUR_API_KEY="ss_live_YOUR_API_KEY" serpspur-mcp
```

Use the container inside any `stdio` MCP client config (Claude Desktop, Cursor, LibreChat, Cline, Zed):

```json
{
  "mcpServers": {
    "serpspur": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "SERPSPUR_API_KEY", "serpspur-mcp"],
      "env": {
        "SERPSPUR_API_KEY": "ss_live_YOUR_API_KEY"
      }
    }
  }
}
```

### 10. Other Clients (Antigravity, n8n, Make, LangChain & Generic)

**Generic Streamable HTTP JSON** *(Antigravity, Cline, Roo Code, Zed, Raycast, Goose, LibreChat, Perplexity MCP)*:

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

**Workflow Automation & SDK Parameters** *(n8n MCP Client Tool, Make, Zapier, LangChain, OpenAI Agents SDK)*:
- **Transport:** Streamable HTTP (stateless JSON-RPC 2.0 over `POST`)
- **Endpoint URL:** `https://serpspur.com/api/v1/mcp` *(alias: `https://serpspur.com/mcp`)*
- **Auth Header:** `Authorization: Bearer ss_live_YOUR_API_KEY` *(also supports `X-API-Key: ss_live_...` or HTTP Basic Auth `email:ss_live_...`)*
- **Protocol Version:** `2025-06-18` *(also supports `2025-03-26` and `2024-11-05`)*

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
| `serpspur_check_serp` | `rank_tracker` | `auto` (`depth=10`) | `1 Cr` Vault · `5 Cr` base Live *(+2/+10 res, +2 AIO, +1/PAA, `5×` Google ops)* | `keyword` *(req)*, `engine`, `location` *(name or ISO-2)*, `language` *(ISO-2 or full name)*, `device`, `domain`, `depth` (10–100), `ai_overview` (`inline`\|`full`), `paa_depth` (0–2), `exact`, `mode` |
| `serpspur_check_serp_multi` | `rank_tracker` | `auto` (`depth=10`) | `1 Cr` cached · `4 Cr` base / live eng *(+ surcharges)* | `keyword` *(req)*, `domain`, `engines[]` (1–7), `depth` (10–100), `ai_overview`, `paa_depth`, `location`, `language`, `mode` |

> **Google Search Operators:** Queries on `engine=google` containing `site:`, `inurl:`, `allinurl:`, `intitle:`, `allintitle:`, `intext:`, `allintext:`, `inanchor:`, `allinanchor:`, `filetype:`, `ext:`, `link:`, `define:`, `info:`, `id:`, `related:`, `source:`, `before:`, or `after:` apply the **`5×`** live multiplier (retired `cache:` returns HTTP `400` at `0 Cr`). See [SERP surcharge rules](./serp-api.md#dynamic-live-credit-surcharges--google-search-operators).

### Keyword Research API (3 Tools · 30-Day Vault · `<= 1 month` Freshness)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_research_keyword` | `keywords` | `lite` (`depth=1`) | `2 Cr` Vault · `15–52 Cr` by depth | `keyword` *(req)*, `country`, `language`, `depth` (0–4), `mode` |
| `serpspur_batch_keywords` | `keywords` | `vault` | `2–16 Cr` / hit (`0` miss) | `keywords[]` *(req, max 50 vault / 10 live)*, `country`, `language`, `mode` |
| `serpspur_golden_keywords` | `keywords` | `live` | `5 Cr` | `period` (`daily`\|`weekly`), `limit` (1–50), `mode` |

### Technical Site Audit & Async Crawl API (5 Tools · 24h Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_audit_url` | `site_audit` | `auto` | `1 Cr` Vault · `5 Cr` Std · `10 Cr` Deep | `url` *(req)*, `device`, `detail` (`standard`\|`full`), `check_links` (0\|1), `mode` |
| `serpspur_batch_audit` | `site_audit` | `vault` | `1 Cr` / hit (`0` miss) | `urls[]` *(req, max 50)*, `mode` |
| `serpspur_start_site_crawl` | `site_audit` | `live` | `1 Cr` / crawled page *(unused refunded)* | `url` *(req)*, `max_pages` (5–100), `device`, `mode` |
| `serpspur_get_crawl_status` | `site_audit` | read | **0 Cr** | `job_id` *(req)*, `page`, `per_page` (1–50), `mode` |
| `serpspur_list_crawls` | `site_audit` | read | **0 Cr** | `limit` (1–50), `mode` |

### Backlinks & Competitor Gap API (3 Tools · 30-Day Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_get_backlinks` | `backlinks` | `auto` | `3 Cr` Vault · `40 Cr` Summary · `75+ Cr` Links | `domain` *(req)*, `include_links` (0\|1), `limit` (1–100, default 25), `dofollow_only`, `one_per_domain`, `mode` |
| `serpspur_backlink_gap` | `backlinks` | `live` | `125 Cr` / competitor + `150 Cr` / 1,000 websites | `target` *(req)*, `competitors[]` *(req, 1–4)*, `limit` (1–100), `mode` |
| `serpspur_batch_backlinks` | `backlinks` | `vault` | `3 Cr` / hit (`0` miss) | `domains[]` *(req, max 50)*, `mode` |

### Domain Explorer API (2 Tools · 30-Day Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_check_domain_traffic` | `domain` | `auto` | `2 Cr` Vault · `18 Cr` Live | `domain` *(req)*, `mode` |
| `serpspur_batch_domain_traffic` | `domain` | `vault` | `2 Cr` / hit (`0` miss) | `domains[]` *(req, max 50)*, `mode` |

### TAI™ Bot Traffic Forensics API (2 Tools · 90-Day Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_check_tai_score` | `tai` | `auto` | `5 Cr` Vault · `110 Cr` Live | `domain` *(req)*, `mode` |
| `serpspur_batch_tai_scores` | `tai` | `vault` | `5 Cr` / hit (`0` miss) | `domains[]` *(req, max 50)*, `mode` |

### AI Mentions & GEO Visibility API (2 Tools · 30-Day Vault)

| Tool | Scope | Default Mode | Credit Cost | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| `serpspur_check_ai_mentions` | `ai_mentions` | `auto` | `6 Cr` Vault · `125 Cr` 1-eng · `250 Cr` both | `domain` *(req)*, `engine` (`google`\|`chat_gpt`\|`both`), `country`, `mode` |
| `serpspur_batch_ai_mentions` | `ai_mentions` | `vault` | `6 Cr` / hit (`0` miss) | `domains[]` *(req, max 50)*, `mode` |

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

## Local stdio Bridge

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
