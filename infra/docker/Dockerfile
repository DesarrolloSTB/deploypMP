FROM node:22-alpine AS build

ENV CI=true
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/config/package.json packages/config/
COPY packages/core-data/package.json packages/core-data/
RUN pnpm install --frozen-lockfile --filter api...

COPY apps/api apps/api
COPY packages packages
RUN pnpm --filter api... build
RUN pnpm install --prod --frozen-lockfile --filter api...

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/packages/core-data/package.json ./packages/core-data/package.json
COPY --from=build /app/packages/core-data/node_modules ./packages/core-data/node_modules
COPY --from=build /app/packages/core-data/dist ./packages/core-data/dist

USER node
EXPOSE 3000
CMD ["node", "apps/api/dist/index.js"]
