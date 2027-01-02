FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS checkout
RUN apt-get update && apt-get install -y --no-install-recommends git && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ARG CODEBEARS_STABLE_FINGERPRINT
LABEL io.codebears.verification.stable-key=$CODEBEARS_STABLE_FINGERPRINT

FROM checkout AS product-test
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
ARG CODEBEARS_SOURCE_COMMIT
LABEL io.codebears.verification.commit=$CODEBEARS_SOURCE_COMMIT

# Preserve the standalone Dockerfile build-and-test entry point.
FROM product-test AS test
RUN --network=none npm run docs:check && npm test
CMD ["node", "--test", "test/core.test.mjs"]
