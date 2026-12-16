FROM node:22-alpine AS base
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    TURBO_TELEMETRY_DISABLED=1
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
WORKDIR /app

FROM base AS prune
COPY . .
RUN pnpm dlx turbo prune api --docker

FROM base AS install
COPY --from=prune /app/out/json/ ./
COPY --from=prune /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
RUN pnpm install --frozen-lockfile

FROM install AS build
COPY --from=prune /app/out/full/ ./
RUN pnpm turbo run build --filter=api

FROM build AS deploy
RUN pnpm --filter=api deploy --prod /prod/api

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deploy --chown=node:node /prod/api ./
USER node
EXPOSE 3001
CMD ["node", "dist/index.js"]
