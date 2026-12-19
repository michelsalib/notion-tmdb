# syntax=docker/dockerfile:1.7

# Builder: install all deps, build the SPA, then compile both entrypoints ahead
# of time into standalone executables (`bun compile` = build --compile --aot).
# They carry the runtime and every dependency, so the runner needs neither Bun
# nor node_modules — only glibc and the built SPA.
FROM oven/bun:1.5 AS builder
WORKDIR /app

# Manifests first for layer caching.
COPY package.json bun.lock ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/

RUN bun install --frozen-lockfile

# Source
COPY tsconfig.json ./
COPY backend ./backend
COPY frontend ./frontend

# Build the SPA into frontend/dist
RUN cd frontend && bun run build

# The HTTP service and the Cloud Run Job (Terraform runs `./job`).
RUN bun compile backend/index.ts --outfile server \
  && bun compile backend/job.ts --outfile job


# Distroless base: glibc and CA certificates, which is all the executables link.
FROM gcr.io/distroless/base-debian12 AS runner
WORKDIR /app

COPY --from=builder /app/server /app/job ./
# The SPA and its locale files, read relative to the working directory — see
# backend/src/paths.ts.
COPY --from=builder /app/frontend/dist ./frontend/dist

ENV NODE_ENV=production
ENV PORT=8080

CMD ["./server"]
