FROM node:22-alpine AS build

WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/api/package.json apps/api/package.json
COPY packages/core-data/package.json packages/core-data/package.json
RUN pnpm install --frozen-lockfile

COPY apps/api apps/api
COPY packages/core-data packages/core-data
RUN pnpm --filter @repo/api build
RUN pnpm install --prod --filter @repo/api... --frozen-lockfile

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/packages/core-data/package.json ./packages/core-data/package.json
COPY --from=build /app/packages/core-data/dist ./packages/core-data/dist

EXPOSE 3001
CMD ["node", "apps/api/dist/index.js"]
