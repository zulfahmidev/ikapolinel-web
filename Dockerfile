# syntax=docker/dockerfile:1

# Production image for IKAPNL: FrankenPHP (Caddy + PHP) serving public/,
# with the same image used for the queue worker and the scheduler.
# See docs/DEPLOY.md.

ARG PHP_VERSION=8.4
ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-bookworm-slim AS node

# ---------------------------------------------------------------------------
# base: PHP runtime with the extensions the app needs.
# ---------------------------------------------------------------------------
FROM dunglas/frankenphp:1-php${PHP_VERSION}-bookworm AS base

# gd is built with WebP/JPEG/FreeType support by install-php-extensions
# (intervention/image encodes uploads as WebP).
RUN install-php-extensions \
        bcmath \
        exif \
        gd \
        intl \
        opcache \
        pcntl \
        pdo_mysql \
        zip \
    && apt-get update \
    && apt-get install -y --no-install-recommends curl unzip \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ---------------------------------------------------------------------------
# vendor: production Composer dependencies.
# ---------------------------------------------------------------------------
FROM base AS vendor

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
ENV COMPOSER_ALLOW_SUPERUSER=1

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --prefer-dist \
        --no-scripts --no-autoloader

COPY . .
RUN composer dump-autoload --no-dev --optimize --classmap-authoritative \
    && php artisan package:discover --ansi

# ---------------------------------------------------------------------------
# assets: Vite+ build. The Wayfinder Vite plugin runs
# `php artisan wayfinder:generate`, so this stage needs PHP and vendor/.
# ---------------------------------------------------------------------------
FROM vendor AS assets

COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

RUN npm ci --no-audit --no-fund
RUN php artisan wayfinder:generate --with-form \
    && npm run build

# ---------------------------------------------------------------------------
# runtime
# ---------------------------------------------------------------------------
FROM base AS runtime

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    SERVER_NAME=:8080 \
    PHP_INI_SCAN_DIR=:/usr/local/etc/php/app.d

COPY docker/php.ini /usr/local/etc/php/app.d/zz-app.ini
COPY docker/Caddyfile /etc/frankenphp/Caddyfile
COPY docker/entrypoint.sh /usr/local/bin/app-entrypoint
RUN chmod +x /usr/local/bin/app-entrypoint \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY --from=vendor --chown=www-data:www-data /app /app
COPY --from=assets --chown=www-data:www-data /app/public/build /app/public/build

# storage/app is a volume shared by app, queue and scheduler; the image copy
# seeds a fresh volume with the right directories and ownership.
RUN rm -rf public/storage public/hot .env \
    && mkdir -p storage/app/public storage/app/private storage/app/purifier \
        storage/framework/cache/data storage/framework/sessions \
        storage/framework/views storage/logs bootstrap/cache \
    && ln -s ../storage/app/public public/storage \
    && chown -R www-data:www-data storage bootstrap/cache public/storage \
    && mkdir -p /data/caddy /config/caddy \
    && chown -R www-data:www-data /data /config

USER www-data

EXPOSE 8080

# Web healthcheck; docker-compose.yml disables it for queue and scheduler.
HEALTHCHECK --interval=15s --timeout=5s --start-period=90s --retries=5 \
    CMD curl -fsS http://127.0.0.1:8080/up >/dev/null || exit 1

ENTRYPOINT ["app-entrypoint"]
CMD ["web"]
