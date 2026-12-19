# syntax=docker/dockerfile:1
#
# LaCabina, production image: built in GitHub Actions and run on a VPS by Coolify, which
# pulls it (the server never builds). Vercel only builds previews.
#
# Runtime contract (mirrored by docker-compose.yml and the Coolify settings):
#   · Runs as the unprivileged `node` user; app files are owned by root, so the
#     process cannot modify its own code even without --read-only.
#   · Built for a read-only root filesystem (--read-only). The ONLY writable
#     paths are two tmpfs mounts provided at run time:
#         /tmp              Node/Next scratch space
#         /app/.next/cache  Next's runtime cache (fetch/ISR data)
#     Both mounted with noexec,nosuid. Nothing else is ever written.
#   · No secrets in the image: .env files stay out of the build context
#     (.dockerignore) and the server reads its variables (OWNER_NIF, the MUNITO_*
#     copilot settings, the KV_* metrics store, rate limits…) at run time only.
#     Without MUNITO_API_KEY the copilot runs in demo mode.
#
# node:26-slim (Debian) rather than alpine: glibc keeps any prebuilt native
# binaries (sharp, @next/swc, three's tooling) on their tested path.

ARG NODE_IMAGE=node:26-slim

# --- 1. dependencies (cached on package-lock.json) ---------------------------
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# --- 2. build ------------------------------------------------------------------
FROM ${NODE_IMAGE} AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- 3. runner -----------------------------------------------------------------
FROM ${NODE_IMAGE} AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1

# The runner only needs `node`: drop npm/npx/corepack (less to patch, nothing
# to install packages with), and create the mount point for the cache tmpfs.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
 && mkdir -p /app/.next/cache \
 && chown node:node /app/.next/cache

# Standalone server + static assets + public files only (owned by root, read-only to `node`).
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

# Commit the image was built from, served by /api/health (last, so it does not
# invalidate the cached layers above).
ARG APP_REVISION=dev
ENV APP_REVISION=$APP_REVISION

USER node
EXPOSE 3000

# No curl in the image: probe with Node's own fetch.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]

CMD ["node", "server.js"]
