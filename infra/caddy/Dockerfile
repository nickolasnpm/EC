# syntax=docker/dockerfile:1
# Builds both frontends and serves them with Caddy. Build context: the repository root.

FROM node:24.21.0-alpine AS angular
WORKDIR /source
COPY FrontendAngular/package.json FrontendAngular/package-lock.json ./
RUN npm ci
COPY FrontendAngular/ ./
RUN npm run build

FROM node:24.21.0-alpine AS react
WORKDIR /source
COPY FrontendReact/package.json FrontendReact/package-lock.json ./
RUN npm ci
COPY FrontendReact/ ./
RUN npm run build

FROM caddy:2.11.9-alpine
COPY infra/caddy/Caddyfile /etc/caddy/Caddyfile
COPY --from=angular /source/dist/frontend-angular/browser /srv/angular
COPY --from=react /source/dist /srv/react
USER 1000:1000
EXPOSE 4200 5173 5042
