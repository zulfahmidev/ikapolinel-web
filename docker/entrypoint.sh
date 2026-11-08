#!/bin/sh
# Container entrypoint for IKAPNL. The first argument is the role:
#   web        migrate (unless RUN_MIGRATIONS=false), cache, serve HTTP on :8080
#   queue      php artisan queue:work
#   scheduler  php artisan schedule:work
# Anything else is executed as-is (e.g. `php artisan tinker`).
set -e

cd /app
role="${1:-web}"

log() {
    echo "[entrypoint:${role}] $*"
}

wait_for_database() {
    attempts=0
    until php -r '
        try {
            new PDO(
                sprintf("mysql:host=%s;port=%s", getenv("DB_HOST"), getenv("DB_PORT") ?: "3306"),
                getenv("DB_USERNAME"),
                getenv("DB_PASSWORD"),
                [PDO::ATTR_TIMEOUT => 3],
            );
        } catch (Throwable $e) {
            fwrite(STDERR, $e->getMessage().PHP_EOL);
            exit(1);
        }
    ' 2>/dev/null; do
        attempts=$((attempts + 1))
        if [ "${attempts}" -ge 60 ]; then
            log "database ${DB_HOST} is not reachable, giving up"
            exit 1
        fi
        log "waiting for database ${DB_HOST}..."
        sleep 2
    done
}

prepare() {
    if [ -z "${APP_KEY}" ]; then
        echo "APP_KEY is not set. Generate one with: php artisan key:generate --show" >&2
        exit 1
    fi

    # storage/app is a shared volume; make sure the expected folders exist.
    mkdir -p storage/app/public storage/app/private storage/app/purifier \
        storage/framework/cache/data storage/framework/sessions \
        storage/framework/views storage/logs
    [ -L public/storage ] || php artisan storage:link --no-interaction
    wait_for_database
}

# Number of rows in `users`; nobody can have edited reference data before the
# first account exists, so the full seeders are safe to (re)run until then.
user_count() {
    php -r '
        $pdo = new PDO(
            sprintf("mysql:host=%s;port=%s;dbname=%s", getenv("DB_HOST"), getenv("DB_PORT") ?: "3306", getenv("DB_DATABASE")),
            getenv("DB_USERNAME"),
            getenv("DB_PASSWORD"),
        );
        echo (int) $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
    '
}

migrate() {
    log "running migrations"
    php artisan migrate --force --no-interaction

    if [ "$(user_count)" = 0 ]; then
        # Roles, superadmin (SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD), settings,
        # majors, study programs and community categories.
        log "no users yet: running all seeders"
        php artisan db:seed --force --no-interaction
    else
        # Idempotent: only adds roles and setting keys that do not exist yet.
        php artisan db:seed --class='Database\Seeders\RoleSeeder' --force --no-interaction
        php artisan db:seed --class='Database\Seeders\SettingSeeder' --force --no-interaction
    fi
}

case "${role}" in
    web)
        prepare
        if [ "${RUN_MIGRATIONS:-true}" = true ]; then
            migrate
        fi
        php artisan optimize --no-interaction
        log "starting FrankenPHP on :8080"
        exec frankenphp run --config /etc/frankenphp/Caddyfile
        ;;
    queue)
        prepare
        php artisan optimize --no-interaction
        exec php artisan queue:work --sleep=3 --tries=3 --max-time=3600 --no-interaction
        ;;
    scheduler)
        prepare
        php artisan optimize --no-interaction
        exec php artisan schedule:work --no-interaction
        ;;
    *)
        exec "$@"
        ;;
esac
