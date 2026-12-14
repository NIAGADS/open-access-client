# this Dockerfile uses conditional targets to build production, development, and staging deployments

FROM node:24.15.0-trixie-slim AS build-tools

ARG BUILD=production

WORKDIR /app

ENV NPM_CONFIG_ALLOW_GIT=all
ENV NEXT_TELEMETRY_DISABLED=1
ENV BUILD_ENV=$BUILD 

# 1. force update the OS packages to pull down newest security patches to 
#    migitgate legacy CVEs since last image build
# 2. install git & ca-certificates for HTTPS (for git-based npm installs) 
#    also install unzip for unziping data.ts TODO: refactor adsp data site so that we don't need data.ts any more

RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends git unzip \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/* 

RUN npm install -g npm@12.0.2

FROM build-tools AS base-builder

ARG APP_DIR

COPY apps/${APP_DIR}/ .
COPY --from=scripts use-canary.mjs /tmp/use-canary.mjs

# 1. substitute canary versions for @niagads packages (staging and, for now, production builds)

RUN node /tmp/use-canary.mjs \
    && npm install --package-lock=false

FROM build-tools AS dev-builder

ARG APP_DIR

COPY . .

RUN npm install --package-lock=false \
    && npm run build

COPY apps/${APP_DIR}/dev.build.env.local apps/${APP_DIR}/.env.local

# source files required to build source tree for next dev
# no production build is required

FROM base-builder AS prod-builder

ARG APP_DIR

COPY apps/${APP_DIR}/prod.build.env.local .env.local

RUN npm run build-app \
    && npm prune --omit=dev

FROM node:24.15.0-trixie-slim AS base-runner

# 1. force update the OS packages to pull down newest security patches to 
#    migitgate legacy CVEs since last image build
RUN apt-get update \
    && apt-get upgrade -y \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app


FROM base-runner AS dev-runner

ARG APP_DIR

# need full code base to build dev source trees
COPY --from=dev-builder --chown=node:node /app ./

WORKDIR /app/apps/${APP_DIR}

EXPOSE 3000 

USER node

CMD ["npm", "run", "start-dev-app"]

FROM gcr.io/distroless/nodejs24-debian13:nonroot AS prod-runner

WORKDIR /app

# only need compiled app
COPY --from=prod-builder /app/node_modules ./node_modules
COPY --from=prod-builder /app/.next ./.next
COPY --from=prod-builder /app/public ./public
COPY --from=prod-builder /app/package.json ./package.json
COPY --from=prod-builder /app/.env.local ./.

EXPOSE 3000

CMD ["node_modules/next/dist/bin/next", "start"]

FROM prod-runner AS staging-runner
