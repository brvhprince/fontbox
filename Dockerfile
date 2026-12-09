# syntax=docker/dockerfile:1

# ---- deps: install node_modules once, cached by lockfile ----
FROM node:22-alpine AS deps
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@8.15.8 --activate
COPY package.json pnpm-lock.yaml ./
# a flat node_modules keeps Next's standalone output simple
RUN pnpm install --frozen-lockfile --config.node-linker=hoisted

# ---- build: compile the Next.js app ----
FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@8.15.8 --activate
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

# ---- run: just the standalone server, migrations and a data volume ----
FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    STORAGE_DIR=/data/storage \
    AUTO_MIGRATE=true

RUN addgroup -S fontbox && adduser -S fontbox -G fontbox \
 && mkdir -p /data/storage && chown -R fontbox:fontbox /data

COPY --from=build --chown=fontbox:fontbox /app/.next/standalone ./
COPY --from=build --chown=fontbox:fontbox /app/.next/static ./.next/static
COPY --from=build --chown=fontbox:fontbox /app/drizzle ./drizzle

USER fontbox
VOLUME ["/data/storage"]
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1

CMD ["node", "server.js"]
