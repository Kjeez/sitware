# Production image for the Sitware Medusa backend (apps/backend).
# The build context is the repository root, because the pnpm workspace and lockfile live there:
#
#   docker build -f apps/backend/Dockerfile --build-arg MEDUSA_BACKEND_URL=https://api.example.com -t sitware-backend .
#
# deploy/docker-compose.yml builds it this way.

# ---- build: install the backend's workspace deps and compile server + admin dashboard ----
FROM node:22-bookworm-slim AS build
WORKDIR /repo
RUN corepack enable

# Manifests first so dependency installation is cached between code changes. The storefront
# manifests are copied only so the workspace matches the lockfile; their dependencies are skipped.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
COPY apps/sitline-storefront/package.json apps/sitline-storefront/
RUN pnpm install --frozen-lockfile --filter sitware-commerce --filter "@sitware/backend..."

COPY eslint.config.ts ./
COPY apps/backend apps/backend

# The admin dashboard is compiled with the public backend URL baked in.
ARG MEDUSA_BACKEND_URL
ENV MEDUSA_BACKEND_URL=${MEDUSA_BACKEND_URL}
WORKDIR /repo/apps/backend
RUN pnpm exec medusa build

# ---- runtime: only the compiled server and its production dependencies ----
FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /repo/apps/backend/.medusa/server ./
# Catalogue data (JSON + photos) read by the SITLINE import script (src/scripts/create-sitline-products).
COPY apps/sitline-storefront/public/catalogue ./data/sitline-products
ENV SITLINE_DATA_DIR=/app/data/sitline-products
RUN npm install --omit=dev --no-audit --no-fund && npm cache clean --force

COPY deploy/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Runs as the unprivileged "node" user that the base image provides.
RUN chown -R node:node /app
USER node

EXPOSE 9000
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
