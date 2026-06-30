# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:22-alpine AS build

WORKDIR /app

# pnpm (lockfile is v9.0 — pnpm 9+).
RUN npm install -g pnpm@9

# Install dependencies first (cached unless manifests change).
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Build. VITE_* vars are baked in at build time, so the API URL the browser
# uses is provided as a build arg.
COPY . .
ARG VITE_API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN pnpm build

# ---- Runtime stage ----
FROM nginx:alpine AS runtime

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
