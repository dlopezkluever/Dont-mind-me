# Simple single-stage image for dev/staging. Optimize later if needed.
# Use Debian-based image to ensure OpenSSL compatibility for Prisma engines
FROM node:18-bullseye-slim

WORKDIR /app

# Install system deps (openssl, libssl1.1, ca-certificates) required by Prisma
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       openssl libssl1.1 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install dependencies for the whole monorepo (workspaces)
COPY package*.json ./
COPY apps ./apps
COPY packages ./packages
COPY docs ./docs
COPY tsconfig.json* ./
# Also copy the base tsconfig that workspaces extend
COPY tsconfig.base.json ./

# Fallback to npm install if lockfile is absent
RUN npm ci || npm install

# Use Prisma binary engines to avoid Node-API engine issues under emulation
ENV PRISMA_CLI_QUERY_ENGINE_TYPE=binary
ENV PRISMA_CLIENT_ENGINE_TYPE=binary

# Generate Prisma Client for linux target inside the container
RUN npx prisma generate --schema packages/database/prisma/schema.prisma

# Build only the API workspace
RUN npm run build --workspace @convofi/api

EXPOSE 3000

ENV NODE_ENV=production
CMD ["node", "apps/api/dist/src/main.js"]
