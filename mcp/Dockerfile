# SERPSpur MCP stdio <-> Streamable HTTP Bridge (Zero Dependencies)
# Build: docker build -t serpspur-mcp ./mcp
# Run:   docker run -i --rm -e SERPSPUR_API_KEY=ss_live_YOUR_API_KEY serpspur-mcp
# Free:  docker run -i --rm serpspur-mcp --sandbox

FROM node:20-alpine

LABEL org.opencontainers.image.title="SERPSpur MCP Server Bridge" \
      org.opencontainers.image.description="Zero-dependency Model Context Protocol stdio bridge for SERPSpur's 24 SEO & AI Intelligence tools" \
      org.opencontainers.image.url="https://serpspur.com/api-docs/mcp-server/" \
      org.opencontainers.image.source="https://github.com/rashidmanhas/SERPSpur" \
      org.opencontainers.image.licenses="MIT"

WORKDIR /app

COPY package.json ./
COPY bin/serpspur-mcp.js ./bin/serpspur-mcp.js

RUN chmod 755 /app/bin/serpspur-mcp.js \
    && chown -R node:node /app

USER node

ENV NODE_ENV=production

ENTRYPOINT ["node", "/app/bin/serpspur-mcp.js"]
