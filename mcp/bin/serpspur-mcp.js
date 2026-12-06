#!/usr/bin/env node
/**
 * @serpspur/mcp — Official Zero-Dependency MCP stdio <-> Streamable HTTP Bridge
 *
 * Connects local stdio-based MCP clients (e.g. Claude Desktop) directly to the
 * hosted SERPSpur Remote MCP Server at https://serpspur.com/api/v1/mcp.
 *
 * Environment variables:
 *   SERPSPUR_API_KEY   Personal ss_live_... key (or ss_live_sandbox_demo for 0-credit sandbox)
 *   SERPSPUR_MCP_URL   Override remote endpoint (default: https://serpspur.com/api/v1/mcp)
 *   SERPSPUR_TIMEOUT   Request timeout in ms (default: 65000)
 *
 * CLI flags:
 *   --sandbox          Force public 0-credit sandbox demo key (ss_live_sandbox_demo)
 *   --url <endpoint>   Override remote MCP Streamable HTTP endpoint
 *   --timeout <ms>     Override HTTP timeout in milliseconds
 *   --version, -v      Print package version
 *   --help, -h         Print usage information
 */

import readline from 'node:readline';

const VERSION = '1.0.0';
const DEFAULT_ENDPOINT = 'https://serpspur.com/api/v1/mcp';
const DEFAULT_TIMEOUT_MS = 65000;

const args = process.argv.slice(2);
let endpoint = process.env.SERPSPUR_MCP_URL || DEFAULT_ENDPOINT;
let apiKey = (process.env.SERPSPUR_API_KEY || '').trim();
let timeoutMs = Number(process.env.SERPSPUR_TIMEOUT || DEFAULT_TIMEOUT_MS);
let sandboxFlag = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--version' || a === '-v') {
    process.stdout.write(`@serpspur/mcp ${VERSION}\n`);
    process.exit(0);
  }
  if (a === '--help' || a === '-h') {
    process.stdout.write(
      `SERPSpur MCP stdio Bridge v${VERSION}\n\n` +
      `Usage:\n` +
      `  SERPSPUR_API_KEY=ss_live_... npx -y @serpspur/mcp\n` +
      `  npx -y @serpspur/mcp --sandbox\n\n` +
      `Options:\n` +
      `  --sandbox          Use the public 0-credit sandbox demo key\n` +
      `  --url <endpoint>   Custom MCP Streamable HTTP endpoint (default: ${DEFAULT_ENDPOINT})\n` +
      `  --timeout <ms>     HTTP request timeout in ms (default: ${DEFAULT_TIMEOUT_MS})\n` +
      `  -v, --version      Print version\n` +
      `  -h, --help         Show help\n\n` +
      `Docs: https://serpspur.com/api-docs/mcp-server/\n`
    );
    process.exit(0);
  }
  if (a === '--sandbox') {
    sandboxFlag = true;
  } else if (a === '--url' && args[i + 1]) {
    endpoint = args[++i].trim();
  } else if (a === '--timeout' && args[i + 1]) {
    timeoutMs = Number(args[++i]);
  }
}

if (!Number.isFinite(timeoutMs) || timeoutMs < 5000) {
  timeoutMs = DEFAULT_TIMEOUT_MS;
}

if (sandboxFlag) {
  apiKey = 'ss_live_sandbox_demo';
}

if (!apiKey) {
  process.stderr.write(
    '[@serpspur/mcp] Missing SERPSPUR_API_KEY environment variable.\n' +
    'Generate a scoped key at https://serpspur.com/api-docs/?tab=mcp or launch with --sandbox for 0-credit testing.\n'
  );
  process.exit(1);
}

let negotiatedProtocol = '2025-06-18';
let inFlight = 0;
let stdinClosed = false;

function maybeExit() {
  if (stdinClosed && inFlight === 0) {
    process.exit(0);
  }
}

function writeJsonLine(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

async function forwardMessage(rawLine) {
  let parsed;
  try {
    parsed = JSON.parse(rawLine);
  } catch (err) {
    writeJsonLine({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: `Parse error: ${err.message}` },
    });
    return;
  }

  const hasId = parsed !== null && typeof parsed === 'object' && Object.prototype.hasOwnProperty.call(parsed, 'id') && parsed.id !== undefined;
  const isNotification = !hasId || (typeof parsed?.method === 'string' && parsed.method.startsWith('notifications/'));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'X-API-Key': apiKey,
        'MCP-Protocol-Version': negotiatedProtocol,
        'User-Agent': `serpspur-mcp-stdio/${VERSION}`,
      },
      body: JSON.stringify(parsed),
      signal: controller.signal,
    });

    const serverVer = res.headers.get('mcp-protocol-version');
    if (serverVer) {
      negotiatedProtocol = serverVer;
    }

    if (isNotification || res.status === 202 || res.status === 204) {
      return;
    }

    const text = await res.text();
    if (!text.trim()) {
      if (!res.ok) {
        writeJsonLine({
          jsonrpc: '2.0',
          id: parsed.id ?? null,
          error: { code: -32000, message: `SERPSpur MCP returned HTTP ${res.status} with empty body.` },
        });
      }
      return;
    }

    let respJson;
    try {
      respJson = JSON.parse(text);
    } catch {
      writeJsonLine({
        jsonrpc: '2.0',
        id: parsed.id ?? null,
        error: {
          code: -32000,
          message: `Unexpected non-JSON response (HTTP ${res.status}) from ${endpoint}.`,
        },
      });
      return;
    }

    if (respJson && typeof respJson === 'object' && respJson.result?.protocolVersion) {
      negotiatedProtocol = respJson.result.protocolVersion;
    }

    if (hasId && respJson && typeof respJson === 'object' && respJson.id === undefined) {
      respJson.id = parsed.id;
    }

    writeJsonLine(respJson);
  } catch (err) {
    if (!isNotification) {
      const msg = err?.name === 'AbortError'
        ? `SERPSpur MCP request timed out after ${Math.round(timeoutMs / 1000)}s.`
        : `Network error contacting ${endpoint}: ${err?.message || String(err)}`;
      writeJsonLine({
        jsonrpc: '2.0',
        id: parsed?.id ?? null,
        error: { code: -32000, message: msg },
      });
    } else {
      process.stderr.write(`[@serpspur/mcp] Notification delivery error: ${err?.message || String(err)}\n`);
    }
  } finally {
    clearTimeout(timer);
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  inFlight++;
  forwardMessage(trimmed).finally(() => {
    inFlight--;
    maybeExit();
  });
});

rl.on('close', () => {
  stdinClosed = true;
  maybeExit();
});
