ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-slim AS build

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN apt-get update -qq && apt-get install --no-install-recommends -y \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable && corepack prepare pnpm@10.30.1 --activate

WORKDIR /app

COPY package.json tsconfig.json eslint.config.mjs ./
RUN pnpm install --no-frozen-lockfile

COPY src ./src
RUN pnpm build
RUN pnpm prune --prod

FROM node:${NODE_VERSION}-slim AS runner

RUN apt-get update -qq && apt-get install --no-install-recommends -y \
    ca-certificates \
    chromium \
    fonts-liberation \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libgbm1 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxkbcommon0 \
    libxrandr2 \
    xdg-utils \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV XDG_CONFIG_HOME=/tmp/.chromium
ENV XDG_CACHE_HOME=/tmp/.chromium

RUN addgroup --system --gid 1001 pdfsvc && \
    adduser --system --uid 1001 --ingroup pdfsvc pdfsvc

COPY --from=build --chown=pdfsvc:pdfsvc /app/dist ./dist
COPY --from=build --chown=pdfsvc:pdfsvc /app/node_modules ./node_modules
COPY --from=build --chown=pdfsvc:pdfsvc /app/package.json ./package.json

USER pdfsvc

EXPOSE 4001
CMD ["node", "dist/server.js"]
