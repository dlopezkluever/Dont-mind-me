# Job image to run Prisma migrations and seed data
FROM node:18-bullseye-slim

WORKDIR /app

# System deps for Prisma binaries
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       openssl libssl1.1 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Copy monorepo contents needed to build database package
COPY package*.json ./
COPY apps ./apps
COPY packages ./packages
COPY tsconfig.json* ./
COPY tsconfig.base.json ./

# Install workspaces
RUN npm ci || npm install

# Prisma engines
ENV PRISMA_CLI_QUERY_ENGINE_TYPE=binary
ENV PRISMA_CLIENT_ENGINE_TYPE=binary

# Generate client and build database package
RUN npx prisma generate --schema packages/database/prisma/schema.prisma
RUN npm run build --workspace @convofi/database

# Copy and configure run script
COPY apps/db-job/run.sh /app/run.sh
RUN chmod +x /app/run.sh

ENV NODE_ENV=production
# Requires DATABASE_URL in env
CMD ["/app/run.sh"]
