# Simple single-stage image for worker
# Use Debian-based image to ensure OpenSSL compatibility for Prisma (if used by worker)
FROM node:18-bullseye-slim

WORKDIR /app

# Install system deps (openssl, ca-certificates)
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
COPY apps ./apps
COPY packages ./packages
COPY tsconfig.json* ./
# Also copy the base tsconfig used by workspaces
COPY tsconfig.base.json ./

RUN npm ci || npm install

RUN npm run build --workspace @convofi/worker

ENV NODE_ENV=production
CMD ["node", "apps/worker/dist/src/main.js"]
