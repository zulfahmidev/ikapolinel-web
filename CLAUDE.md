# CLAUDE.md — IKAPNL

Website **Ikatan Alumni Politeknik Negeri Lhokseumawe (IKAPNL)**: berita, acara, komunitas, lowongan kerja, profil pengguna ala LinkedIn, direktori alumni, dan verifikasi alumni lewat rekomendasi.

## Sumber kebenaran

- **`docs/DESIGN.md` adalah acuan utama desain.** Baca bagian yang relevan sebelum membuat atau mengubah fitur. Jika ada konflik antara kode dan dokumen, tanyakan ke pengguna — jangan menebak.
- Jika pengguna mengubah keputusan desain, **perbarui `docs/DESIGN.md`** (naikkan nomor versi di header) dan perbarui file ini bila aturan di bawah ikut berubah.
- Jangan menambah fitur di luar dokumen tanpa bertanya. Jika menambahkan detail kecil yang tidak diminta, sebutkan secara eksplisit agar pengguna bisa menolak.
- Berkomunikasi dengan pengguna dalam **Bahasa Indonesia**.

## Stack

Laravel (versi mayor stabil terbaru saat scaffold, minimal 12) · Inertia.js · React + TypeScript · MySQL 8 · Tailwind CSS v4 · Laravel React Starter Kit · shadcn/ui (khusus admin) · Radix UI primitives · TipTap · Pest.

Versi terpasang (scaffold 2026-11-01, starter kit branch `main`): **Laravel 13.39.0** (PHP ≥ 8.3), Inertia 3 (`inertiajs/inertia-laravel` ^3, `@inertiajs/react` ^3), Fortify (tanpa 2FA/passkey — dihapus di Task 3), React 19, Tailwind 4, **Vite+ (`vp`)** sebagai build/lint/format (oxlint + oxfmt, konfigurasi di `vite.config.ts` — **tidak ada ESLint**), Wayfinder (route TS di-generate ke `resources/js/routes`, di-gitignore), Pest 4, `laravel-lang/common` (`lang/id/*.php`), `laravel-react-i18n`, `@fontsource-variable/plus-jakarta-sans`.

## Aturan wajib

### Bahasa
- Kode, nama file/komponen, komentar, tabel, kolom, nilai enum, URL & nama route: **Bahasa Inggris** (`/news`, `/events`, `/communities`, `/jobs`, `/alumni`, `/admin/alumni-applications`).
- Teks yang tampil ke pengguna: **Bahasa Indonesia**, lewat file terjemahan (`lang/id/*.php`, `lang/id.json`) dengan `__()` di backend dan helper terjemahan di React. **Jangan hardcode teks Indonesia di komponen.**
- Locale `id`, format tanggal/angka `id-ID`.

### Tampilan
- **Tidak ada dark mode.** Jangan menulis class `dark:` atau selector `.dark`; fitur appearance bawaan starter kit harus dihapus. `color-scheme: light`.
- **shadcn/ui hanya untuk admin panel** (`/admin`, `components/ui`, `components/admin`). Situs publik & halaman pengguna memakai komponen sendiri di `components/site/` — Radix primitives hanya untuk perilaku/aksesibilitas, seluruh styling ditulis sendiri. Halaman non-admin dilarang import dari `components/ui`/`components/admin`.
- Halaman pengguna (profil, rekomendasi, pengaturan, direktori) menyatu dengan situs publik (navbar & footer sama), bukan layout sidebar.
- **Tidak ada halaman dashboard pengguna.** `/profile` (Profil Saya) adalah halaman utama pengguna sekaligus tujuan redirect setelah login/registrasi/verifikasi email. Halaman ini berisi profil, kartu status verifikasi, permintaan rekomendasi yang menunggu, kelengkapan profil, serta acara & lowongan terbaru. Route `dashboard` bawaan starter kit dihapus.
- **Warna hanya lewat token** (lihat DESIGN.md 3.2), jangan hex langsung: `primary` #F7C600, `primary-dark` #C99A00, `ink` #1A1A1A, `body` #4A4A4A, `surface` #F4F4F4, `background` #FFFFFF, plus `border` #E5E5E5, `destructive` #DC2626, `success` #16A34A.
  - Kuning = aksen (±10%), satu tombol kuning per area.
  - Teks di atas kuning **selalu `ink`**, tidak pernah putih.
  - `primary-dark` tidak dipakai sebagai warna teks di latar terang.
- Font **Plus Jakarta Sans**, self-host via `@fontsource-variable/plus-jakarta-sans` (situs & admin).
- **Responsif, mobile-first**, tanpa scroll horizontal mulai 360px, area sentuh ≥ 44px, modal menjadi layar penuh/drawer di ponsel. Admin panel juga harus responsif.

### Peran & akses
- **Tabel `users` tidak punya kolom role.** Role ada di `roles` (`admin`, `superadmin`) + pivot `role_user`. Pengguna biasa tidak punya baris role. `isAdmin()` mencakup superadmin. Gunakan enum `RoleName`.
- Superadmin hanya dari seeder (`SUPERADMIN_EMAIL`/`SUPERADMIN_PASSWORD` di `.env`) atau console command; tidak bisa diubah lewat UI. Superadmin menambah admin dengan memasukkan email akun yang sudah registrasi & terverifikasi email.
- Status alumni diturunkan dari `alumni_profiles.status = 'verified'`, **bukan role**. Admin tidak wajib alumni.
- Berita, acara, komunitas, dan lowongan **hanya dibuat oleh admin**.

### Konten
- Kaitan berita/acara ↔ komunitas lewat tabel **`community_posts`** (`id`, `community_id`, `post_id`, `post_type` enum(`news`,`event`)), relasi polimorfik Laravel (`morphToMany`/`morphedByMany` dengan nama `post`), `Relation::enforceMorphMap`, trait `HasCommunities`. `post_id` tanpa FK → bersihkan kaitan saat `forceDeleting`. Dirancang agar kelak bisa menampung postingan anggota.
- Komunitas: **tidak ada status draft/published**, memakai **foto profil** (bukan logo) + sampul, konten profil rich text. Halaman detail bertab Profil / Berita / Acara.
- HTML rich text **wajib disanitasi di server**.

### Profil, direktori & verifikasi alumni
- Semua pengguna terdaftar punya profil ala LinkedIn (`profiles`, `work_experiences`, `educations`); data pendidikan PNL + status verifikasi di `alumni_profiles`. **NIM opsional dan tidak unik.**
- **Direktori & profil alumni hanya bisa diakses alumni terverifikasi.** Profil yang belum terverifikasi tidak pernah muncul di direktori (hanya pemilik, admin, dan perekomendasi aktif yang bisa melihatnya).
- Data profil difilter di backend sesuai hak akses viewer (`ProfileResource`). Jangan kirim data privat lalu menyembunyikannya di frontend.
- Verifikasi:
  - Pemohon **memasukkan email** alumni terverifikasi (bukan memilih dari daftar): minimal `max(3, ambang batas)`, maksimal 5.
  - Email valid tampil sebagai chip + kartu pratinjau ala Gmail, berisi hanya foto, nama, email, jurusan, prodi, dan angkatan. Endpoint cek email di-rate limit; pengecekan biasa tidak dicatat, hanya yang mencapai batas yang masuk audit trail.
  - Perekomendasi hanya punya **Rekomendasikan** / **Lewati** — **tidak ada tombol tolak**. "Lewati" dan kedaluwarsa (14 hari) tampil sama di sisi pemohon ("Tidak dapat merekomendasikan") dan bisa diganti.
  - **Ambang batas** rekomendasi diatur admin di `/admin/settings` (tabel `settings`, key `alumni.required_recommendations`, 1–5, default 3); perubahan memicu evaluasi ulang pengajuan `pending`.
  - Admin bisa verifikasi/tolak/cabut secara manual (dipakai untuk alumni pertama). **Tidak ada impor data alumni** dan **tidak ada undangan** ke email yang belum terdaftar.
  - Logika dipusatkan di `AlumniVerificationService`, dalam transaksi DB dengan `lockForUpdate`.

### Notifikasi
- **Tidak ada fitur notifikasi** (in-app maupun email). Email yang ada hanya verifikasi email & reset password.
- Satu-satunya penanda: **bulatan merah** (`destructive`, tanpa angka) di avatar navbar, menu "Permintaan Rekomendasi", dan tombol menu mobile, jika ada permintaan rekomendasi `pending` yang belum kedaluwarsa. Data dari shared prop Inertia `auth.user.has_pending_recommendations`. Tidak realtime.

### Audit trail (sederhana, jangan sampai membengkak)
- **Satu tabel `audit_logs`** (`actor_id`, `action`, `subject_type`, `subject_id`, `properties` json kecil, `ip_address`, `created_at`). Jangan membuat tabel log terpisah per fitur.
- Ditulis **eksplisit** lewat `AuditLogger` di titik aksi penting, dengan enum `AuditAction`. **Jangan** pakai observer model otomatis atau paket activitylog.
- Yang dicatat hanya aksi penting: CRUD/publish konten & master data, beri/cabut admin, aksi verifikasi alumni, perubahan pengaturan, dan `email_check_throttled`. **Tidak dicatat**: page view, login, edit profil pengguna, cek email biasa, pencarian.
- **Jangan simpan isi data**: untuk update simpan nama field yang berubah saja; `from`/`to` hanya untuk nilai pendek (status, role, nilai pengaturan). Rich text tidak pernah disimpan.
- Dihapus otomatis setelah 365 hari (`Prunable` + `model:prune` harian, `config/audit.php`).
- Halaman `/admin/audit-logs` khusus superadmin, hanya-baca.

## Di luar cakupan fase ini

RSVP acara internal, 2FA/passkey & hapus akun mandiri, keanggotaan/forum komunitas, konten buatan pengguna, fitur sosial (koneksi, feed, chat), impor alumni, undangan registrasi, notifikasi, dark mode, website berbahasa Inggris, pembayaran, aplikasi mobile.

## Pengujian

- Feature test dengan Pest untuk setiap fitur; prioritas pada alur verifikasi alumni, hak akses (admin/superadmin/alumni/tamu), visibilitas data profil, dan `community_posts`.
- Cek tampilan di lebar 360, 768, 1024, dan 1280px.
- Daftar skenario uji lengkap ada di `docs/DESIGN.md` bagian 9.

## Status proyek

Task 1–8 plan selesai (fitur lengkap sesuai `docs/DESIGN.md`); berikutnya review menyeluruh oleh reviewer terpisah. Perintah:

| Keperluan | Perintah |
|---|---|
| Dev server (Laravel + Vite + queue) | `composer run dev` |
| Test (Pest, DB MySQL `ikapnl_testing`) | `php artisan test` |
| Browser test (Pest Browser + Playwright Chromium; butuh `npm run build`) | `composer test:browser` (atau `npm run build && php artisan test tests/Browser`) |
| Lint + format check (oxlint/oxfmt via Vite+) | `npm run lint` (perbaiki otomatis: `npm run lint:fix`) |
| Type check TS | `npm run types` |
| Build produksi | `npm run build` |
| Penjaga tanpa dark mode | `npm run check:no-dark` |
| Gaya PHP / analisis statis | `vendor/bin/pint --test` · `vendor/bin/phpstan analyse` |

Baseline sebelum dan sesudah setiap task: `php artisan test && npm run lint && npm run types && npm run build && npm run check:no-dark`.

Catatan deploy:
- **Queue worker wajib berjalan** (`php artisan queue:work`): evaluasi ulang pengajuan saat ambang batas rekomendasi diubah memakai job `ReevaluatePendingAlumniApplications`.
- **Scheduler wajib berjalan** (cron `* * * * * php artisan schedule:run`): `recommendations:expire` (per jam), `jobs:close-expired` (harian 00:05), `model:prune` (harian, audit log > 365 hari).
- Jalankan `php artisan storage:link`; isi `MAIL_FROM_ADDRESS` dengan alamat kontak asli (dipakai tombol "Hubungi Admin" untuk alumni yang dicabut).
- Belum diuji di perangkat nyata (Android & iPhone) — lakukan sebelum rilis (DESIGN.md 3.7).

Catatan lingkungan lokal:
- MySQL 8.0 berjalan di container Docker `ikapnl-mysql` pada port **3307** (root tanpa password; port 3306 dipakai container lain). Database `ikapnl` & `ikapnl_testing`. Jalankan `docker start ikapnl-mysql` bila mati.
- Larangan import shadcn/admin dari halaman situs ditegakkan aturan oxlint `no-restricted-imports` di `vite.config.ts` → `lint.overrides`.
- Gambar unggahan (sampul, foto komunitas, gambar editor) disimpan di disk `public` sebagai WebP dengan URL relatif `/storage/...`; jalankan `php artisan storage:link` sekali di mesin lokal.
- Feature test memanggil `withoutVite()` (di `tests/TestCase.php`), jadi tidak butuh `public/build`. Browser test (`tests/Browser`, base `tests/BrowserTestCase.php`) justru butuh build; Chromium dipasang via `npx playwright install chromium`. Screenshot kegagalan di `tests/Browser/Screenshots` (di-gitignore).
- `laravel-react-i18n` mendeklarasikan `react ^18` sebagai dependency; `package.json` → `overrides` memaksanya memakai React proyek (tanpa ini ada dua salinan React dan halaman blank). Jangan jalankan CLI shadcn tanpa memeriksa hasilnya: CLI memakai pnpm (ada `pnpm-workspace.yaml`), menulis `import { cn } from "cn"`, dan menambahkan kelas `dark:` — perbaiki ke `@/lib/utils`, hapus `dark:`, hapus `pnpm-lock.yaml`.
- Teks admin di `lang/id/admin.php`, dibaca React lewat plugin `laravel-react-i18n` (file PHP dikonversi saat build). Hindari placeholder yang satu merupakan awalan yang lain (mis. `:to` dan `:total`) — penggantian berbasis awalan.
- `lang/` dikecualikan dari Pint (file hasil `laravel-lang`); `docs/` & `CLAUDE.md` dikecualikan dari formatter.

## Implementation plan

- Pengerjaan mengikuti **`docs/superpowers/plans/2026-11-01-ikapnl.md`** (8 task berurutan). Urutan di plan ini menggantikan tahapan kasar di `docs/DESIGN.md` bagian 10.
- **Metode eksekusi: Native** (dipilih pengguna). Kerjakan task sendiri di session ini memakai skill `superpowers:executing-plans` — jangan mendelegasikan task ke subagent. Satu review menyeluruh oleh reviewer terpisah dilakukan setelah Task 8 selesai.
- Setiap task dirancang untuk dikerjakan di **session terpisah**. Saat diminta "lanjutkan plan" atau "kerjakan task berikutnya":
  1. Buka file plan, cari task pertama yang checkbox-nya belum dicentang (`- [ ]`).
  2. Ikuti bagian "Cara memakai plan ini" di awal plan: baca bagian `docs/DESIGN.md` yang disebut task, baca blok **Interfaces**, pastikan baseline test hijau.
  3. Kerjakan langkah berurutan dan **centang checkbox di file plan** (`- [x]`) setiap langkah selesai, agar session berikutnya tahu posisi terakhir.
  4. Akhiri task dengan verifikasi dan commit sesuai langkah terakhir task.
- Nama class, method, route, dan props yang disebut di blok Interfaces adalah kontrak antar-task — jangan diganti tanpa memperbarui plan (dan task lain yang memakainya).
