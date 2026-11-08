# Deploy IKAPNL di Dokploy (Docker Compose)

## Isi stack

| File | Fungsi |
|---|---|
| `Dockerfile` | Image produksi multi-stage: dependensi Composer (`--no-dev`), build aset Vite+ (Wayfinder di-generate di dalam build), runtime **FrankenPHP** (PHP 8.4 + Caddy) dengan ekstensi `pdo_mysql`, `gd` (WebP), `intl`, `zip`, `bcmath`, `exif`, `pcntl`, `opcache`. Berjalan sebagai `www-data` di port **8080**. |
| `docker/entrypoint.sh` | Langkah start per peran (`web`, `queue`, `scheduler`). |
| `docker/Caddyfile`, `docker/php.ini` | Konfigurasi server web & PHP produksi. |
| `docker-compose.yml` | Service `app`, `queue`, `scheduler`, `mysql`. |
| `.env.production.example` | Daftar variabel lingkungan produksi (tanpa nilai rahasia). |

Service:

| Service | Perintah | Keterangan |
|---|---|---|
| `app` | `web` | Menunggu MySQL, `migrate --force`, seeder, `php artisan optimize`, lalu melayani HTTP di 8080. Healthcheck `GET /up`. |
| `queue` | `queue` | `php artisan queue:work` (evaluasi ulang pengajuan saat ambang rekomendasi berubah). Mulai setelah `app` sehat. |
| `scheduler` | `scheduler` | `php artisan schedule:work` (`recommendations:expire` per jam, `jobs:close-expired` 00:05). Mulai setelah `app` sehat. |
| `mysql` | — | MySQL 8.4, tidak membuka port ke luar stack. |

Volume persisten:

| Volume | Isi |
|---|---|
| `app-storage` → `/app/storage/app` | Unggahan gambar (`storage/app/public`) dan cache HTML Purifier; dipakai bersama `app`, `queue`, `scheduler`. |
| `mysql-data` → `/var/lib/mysql` | Database. |

`public/storage` sudah berupa symlink di image (setara `php artisan storage:link`). Log ditulis ke stderr (lihat tab **Logs** di Dokploy).

### Saat container `app` start

1. `migrate --force`.
2. Jika tabel `users` masih kosong (instalasi baru, atau superadmin belum berhasil dibuat): **semua seeder** (`db:seed`): role, superadmin dari `SUPERADMIN_EMAIL`/`SUPERADMIN_PASSWORD`, pengaturan, jurusan, program studi, kategori komunitas. Jika sudah ada pengguna: hanya `RoleSeeder` dan `SettingSeeder` (hanya menambah yang belum ada), sehingga jurusan, program studi, atau kategori yang dihapus admin tidak muncul kembali dan superadmin tidak dibuat ulang.
3. `php artisan optimize` (config, route, event, dan view cache).

Set `RUN_MIGRATIONS=false` di service `app` untuk melewati langkah 1–2.

## Langkah deploy

1. **DNS**: buat A record domain (mis. `ikapnl.example.com`) ke IP server Dokploy.
2. **Buat service**: di project Dokploy → *Create Service* → **Compose** → tipe *Docker Compose*. Sumber: repository Git ini, branch yang akan dideploy, *Compose Path* `./docker-compose.yml`.
3. **Environment**: salin isi `.env.production.example` ke tab *Environment*, lalu isi:
   - `APP_KEY`: hasil `php artisan key:generate --show` (di mesin lokal). Jangan diganti setelah situs berjalan.
   - `APP_URL`: `https://` + domain.
   - `DB_PASSWORD`, `DB_ROOT_PASSWORD`: password acak yang panjang. Hanya berlaku saat volume `mysql-data` pertama kali dibuat.
   - `MAIL_*`: SMTP untuk verifikasi email & reset password; `MAIL_FROM_ADDRESS` alamat kontak asli (dipakai tombol "Hubungi Admin").
   - `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD`: akun superadmin awal (wajib ganti password saat login pertama; di produksi password minimal 12 karakter dengan huruf besar-kecil, angka, dan simbol).
4. **Domain**: tab *Domains* → *Add Domain* → service **`app`**, port **8080**, path `/`, aktifkan HTTPS dengan certificate *Let's Encrypt*. Dokploy menambahkan label Traefik dan jaringan `dokploy-network` saat deploy (cek dengan *Preview Compose*).
5. **Deploy**. Pantau tab *Logs* service `app` sampai muncul `starting FrankenPHP on :8080`.
6. Buka domain, login sebagai superadmin, dan ganti password.

Deploy berikutnya (push ke branch atau tombol *Deploy*) membangun ulang image dan menjalankan migration baru secara otomatis; volume tetap.

## Perintah manual

Jalankan dari tab *Terminal* container `app` di Dokploy, atau `docker compose exec app …` di server:

```bash
# Buat/memastikan superadmin dari SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD
php artisan db:seed --class='Database\Seeders\SuperAdminSeeder' --force

# Status migration
php artisan migrate:status
```

## Backup

- Database (sebelum migration yang mengubah/menghapus data, dan berkala):

  ```bash
  docker compose exec -T mysql sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines "$MYSQL_DATABASE"' > ikapnl-$(date +%F).sql
  ```

- Unggahan: volume `app-storage`. Keduanya volume bernama, sehingga bisa memakai fitur *Volume Backups* Dokploy ke S3.

## Uji lokal

```bash
cp .env.production.example .env.production.local   # isi APP_KEY, password, dll.
# untuk HTTP lokal: APP_URL=http://localhost:8088, SESSION_SECURE_COOKIE=false, MAIL_MAILER=log
docker compose -p ikapnl-local --env-file .env.production.local build
docker compose -p ikapnl-local --env-file .env.production.local \
  -f docker-compose.yml -f docker-compose.local.yml up -d
```

`docker-compose.local.yml` hanya membuka port `8088` ke service `app` untuk pengujian lokal; di Dokploy port tidak dibuka, domain lewat Traefik.
