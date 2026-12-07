# Build stage: produces dist/. SELF_HOST=1 (default) bundles the Python engine so the site has no CDN dependency.
FROM node:20-alpine AS build
WORKDIR /src
COPY . .
ARG SELF_HOST=1
RUN if [ "$SELF_HOST" = "1" ]; then node tools/vendor-pyodide.js && node tools/build.js --with-vendor; else node tools/build.js; fi \
 && node tools/check-dist.js

# Runtime stage: unprivileged nginx serving static files on 8080.
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/security-headers.inc /etc/nginx/conf.d/security-headers.inc
COPY --from=build /src/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
