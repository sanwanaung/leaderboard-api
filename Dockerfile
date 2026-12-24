FROM node:26-slim AS build

WORKDIR /app

RUN npm install -g pnpm@12.30.1

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile

COPY tsconfig.json ./
COPY migrations ./migrations
COPY src ./src

RUN pnpm run build

# =========================
# Production Stage
# =========================

FROM node:26-slim AS runtime

WORKDIR /app

RUN npm install -g pnpm@12.30.1

ENV NODE_ENV=production
ENV PORT=8081

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --prod --frozen-lockfile

COPY --from=build --chown=node:node /app/dist ./dist

USER node

EXPOSE 8081

CMD ["node", "dist/src/server.js"]