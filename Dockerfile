FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY mcp-server/index.mjs ./mcp-server/index.mjs
COPY mcp-server/package.json ./mcp-server/package.json

RUN chmod +x /app/mcp-server/index.mjs

ENV NODE_ENV=production

USER node

ENTRYPOINT ["node", "/app/mcp-server/index.mjs"]
