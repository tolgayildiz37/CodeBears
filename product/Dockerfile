FROM node:24-bookworm-slim AS test
RUN apt-get update && apt-get install -y --no-install-recommends git && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY tsconfig.json ./
COPY src ./src
COPY test ./test
COPY tools ./tools
COPY dashboard ./dashboard
COPY skills ./skills
COPY locales ./locales
COPY README.md README.tr.md CHANGELOG.md CHANGELOG.tr.md USAGE.tr.md RELEASE-HISTORY.tr.md ./
RUN --network=none npm run docs:check && npm test
CMD ["node", "--test", "test/core.test.mjs"]
