FROM node:24-bookworm-slim AS base
WORKDIR /app

RUN apt-get update && apt-get install -y python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies
COPY package*.json ./
RUN npm ci

FROM dependencies AS runner
ENV NODE_ENV=production
COPY . .
RUN mkdir -p /data && chown -R node:node /app /data
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD node -e "fetch('http://127.0.0.1:4000/api/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["npm", "run", "start"]
