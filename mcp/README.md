# `@serpspur/mcp`

Official zero-dependency Model Context Protocol (`stdio` ↔ Streamable HTTP) bridge for the **SERPSpur Universal SEO & AI Intelligence API** — exposing **24 curated tools**, **4 workflow prompts**, and **2 documentation resources** to Claude Desktop, Cursor, VS Code Copilot, Windsurf, Antigravity, and any MCP client.

> **Prefer zero-install remote MCP?** Clients supporting Streamable HTTP & OAuth 2.1 (Claude.ai, ChatGPT, Claude Code, Cursor, VS Code, Windsurf) can connect directly to **`https://serpspur.com/api/v1/mcp`** without Node.js. See the [full MCP Server Guide](../docs/mcp-server.md).

## Requirements

- Node.js **18.0.0+** (uses native `fetch` — zero third-party dependencies)
- A SERPSpur `ss_live_...` API key from [serpspur.com/api-docs/?tab=mcp](https://serpspur.com/api-docs/?tab=mcp) — or use `--sandbox` for instant 0-credit testing

## Quick Start

### Claude Desktop (`claude_desktop_config.json`)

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

### Zero-Credit Sandbox Test

```bash
npx -y @serpspur/mcp --sandbox
```

Or directly from a local clone of this repo (before publishing to npm):

```bash
node ./mcp/bin/serpspur-mcp.js --sandbox
```

## CLI Options & Environment Variables

| Option / Env Var | Default | Description |
| :--- | :--- | :--- |
| `SERPSPUR_API_KEY` | *(required unless `--sandbox`)* | Personal `ss_live_...` key with scoped permissions & daily credit cap |
| `--sandbox` | `false` | Uses `ss_live_sandbox_demo` (`mode="sandbox"`, strictly 0 credits) |
| `--url` / `SERPSPUR_MCP_URL` | `https://serpspur.com/api/v1/mcp` | Custom remote MCP Streamable HTTP endpoint |
| `--timeout` / `SERPSPUR_TIMEOUT` | `65000` | HTTP timeout per JSON-RPC call in milliseconds |

## Included Capabilities

- **7 SEO & AI Intelligence APIs (20 tools):** 7-Engine Live SERP, Keyword Research & Golden Gems, JS-Rendered Site Audit & Async Crawls, Backlinks & Competitor Gap, Domain Traffic Explorer, TAI™ Bot Traffic Forensics, and AI Mentions & GEO Visibility.
- **Saved Dashboard Projects (4 read-only tools — 0 Cr):** List projects, project health summary, paginated broken links (`4xx`/`5xx`), and tracked/ranked keywords.
- **4 Workflow Prompts:** `full_seo_teardown`, `vet_link_prospect`, `find_golden_keywords`, `omnichannel_rank_check`.
- **2 Live Resources:** `serpspur://docs/pricing`, `serpspur://docs/openapi`.

## Publishing Note

```bash
cd mcp
npm publish --access public
```

Full documentation: [docs/mcp-server.md](../docs/mcp-server.md) · Portal: [serpspur.com/api-docs/?tab=mcp](https://serpspur.com/api-docs/?tab=mcp)
