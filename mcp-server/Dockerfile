FROM node:22-alpine

WORKDIR /app

COPY package.json index.mjs ./

RUN chmod +x /app/index.mjs

ENV NODE_ENV=production

USER node

ENTRYPOINT ["node", "/app/index.mjs"]
