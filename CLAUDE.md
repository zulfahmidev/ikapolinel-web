# CLAUDE.md — IKAPNL

Website **Ikatan Alumni Politeknik Negeri Lhokseumawe (IKAPNL)**: berita, acara, komunitas, lowongan kerja, profil pengguna ala LinkedIn, verifikasi alumni lewat rekomendasi, direktori alumni, dan admin panel.

## Cara bekerja

- Berkomunikasi dengan pengguna dalam **Bahasa Indonesia**.
- **`docs/DESIGN.md` menggambarkan website saat ini** (fitur, use case, alur, tampilan, data, akses). Baca bagian yang relevan sebelum mengubah fitur. Jika kode dan dokumen berbeda, tanyakan ke pengguna — jangan menebak.
- **Setiap perubahan yang diminta pengguna dan menyentuh desain — fitur, use case, alur, aturan akses, tampilan, data, atau teks penting — wajib memperbarui `docs/DESIGN.md` di perubahan yang sama**, agar dokumen selalu sesuai dengan website. Perbarui juga tanggal "Terakhir diperbarui".
- `DESIGN.md` hanya berisi deskripsi website. **Jangan** menulis catatan implementasi, alasan/rasional, riwayat keputusan, rencana, saran ("pertimbangkan…"), daftar pengujian, atau status pengerjaan di sana.
- Perbarui file ini bila aturan kerja di bawah ikut berubah.
- Jangan menambah fitur di luar permintaan tanpa bertanya. Jika menambahkan detail kecil yang tidak diminta, sebutkan secara eksplisit agar pengguna bisa menolak.
- Perubahan besar: buat plan dulu sebelum mengerjakan.

## Stack

**Laravel 13** (PHP ≥ 8.3) · Inertia 3 · React 19 + TypeScript · MySQL 8 · Tailwind CSS 4 · Fortify (tanpa 2FA/passkey) · shadcn/ui (khusus admin) · Radix UI primitives · TipTap · mews/purifier · intervention/image · Wayfinder (route TS di `resources/js/routes`, di-generate, di-gitignore) · Pest 4 + Pest Browser (Playwright) · **Vite+ (`vp`)** untuk build/lint/format (oxlint + oxfmt, konfigurasi di `vite.config.ts` — tidak ada ESLint) · font `@fontsource-variable/plus-jakarta-sans`.

## Aturan wajib

### Bahasa
- Kode, nama file/komponen, komentar, tabel, kolom, nilai enum, URL & nama route: **Bahasa Inggris**.
- Teks yang tampil ke pengguna: **Bahasa Indonesia, ditulis langsung** di komponen React dan kode PHP. **Tidak ada fitur bahasa/terjemahan** — jangan memakai `__()`/`trans()` untuk teks aplikasi dan jangan menambah library i18n.
- Label nilai enum yang dipakai di beberapa tempat: `resources/js/lib/labels.ts` (React) dan method `label()` di enum PHP.
- `lang/` hanya untuk teks bawaan Laravel: `lang/id/{validation,auth,passwords,pagination}.php` dan `lang/id.json` (teks framework, mis. email verifikasi & reset password). Jangan menambah kunci aplikasi di sana.
- Format tanggal/angka `id-ID`; waktu ditampilkan dalam WIB.

### Tampilan
- **Tidak ada dark mode**: jangan menulis class `dark:` atau selector `.dark` (`npm run check:no-dark` menjaga ini).
- **shadcn/ui hanya untuk admin panel** (`pages/admin`, `components/ui`, `components/admin`). Situs & halaman pengguna memakai `components/site`, `components/profile`, `components/alumni`, `components/community` — Radix hanya untuk perilaku/aksesibilitas, styling ditulis sendiri. Larangan import ditegakkan aturan oxlint `no-restricted-imports` di `vite.config.ts`.
- **Warna hanya lewat token** (DESIGN.md 3.3), tidak ada hex di komponen. Kuning = aksen, satu tombol kuning per area, teks di atas kuning selalu `ink`.
- **Satu editor rich text** untuk admin & situs: `components/rich-text-editor.tsx` (gaya situs, tanpa shadcn); endpoint unggah gambar lewat prop `uploadUrl` (admin: `admin.uploads.images.store`, admin komunitas: `communities.uploads.images`). Jangan membuat editor kedua.
- **Responsif, mobile-first**: tanpa scroll horizontal mulai 360px, area sentuh ≥ 44px, modal layar penuh di ponsel. Admin panel juga responsif. Item grid berisi teks panjang butuh `min-w-0`.

### Gambar
- **Setiap input gambar wajib punya crop sesuai rasio kebutuhannya**: situs/pengguna memakai `ImagePicker` (`components/site`), admin memakai `ImageUpload` (`components/admin`), keduanya di atas `ImageCropArea`; editor rich text punya crop dengan pilihan rasio. Jangan membuat `<input type="file">` gambar tanpa crop.
- **Gambar wajib dioptimalkan di tiga titik**: (1) unggah — hasil crop diperkecil & di-encode WebP di browser (`cropImage` di `resources/js/lib/image.ts`); (2) simpan — lewat `ImageUploadService::store($file, ImagePreset::…)` (crop tengah ke rasio, hanya memperkecil, WebP tanpa metadata); (3) tampil — `width`/`height` (`presetSize()`), `decoding="async"`, `loading="lazy"` kecuali gambar utama di atas halaman (`fetchPriority="high"`).
- Jenis gambar baru = tambah case di enum `App\Enums\ImagePreset` **dan** `IMAGE_PRESETS` di `resources/js/lib/image.ts` (rasio & ukuran harus sama), lalu tabel gambar di DESIGN.md 9. Rasio crop harus sama dengan rasio tampilannya.

### Akses & data
- Tabel `users` **tidak punya kolom role**; role di `roles` + `role_user` (enum `RoleName`, `isAdmin()` mencakup superadmin). Status alumni dari `alumni_profiles.status = verified`, bukan role.
- Data profil disaring di backend sesuai viewer (`ProfileResource` + `ProfilePolicy`); jangan kirim data privat lalu menyembunyikannya di frontend. Profil yang tidak boleh dilihat → 404.
- Logika verifikasi alumni dipusatkan di `AlumniVerificationService` (transaksi + `lockForUpdate`).
- HTML rich text **wajib disanitasi di server** (`App\Support\RichText`).
- Kaitan berita/acara ↔ komunitas lewat `community_posts` (polimorfik, trait `HasCommunities`).
- Peran komunitas (`member`/`admin`) di `community_members`, bukan `roles`; akses kelola komunitas lewat `CommunityPolicy` (gagal → 404). Asal kaitan postingan di `community_posts.origin` (`community` boleh disunting/dihapus admin komunitas, `site` hanya dilepas kaitannya).

### Migrasi database (data tidak boleh hilang)
- Perubahan skema **selalu lewat migration baru**; jangan mengubah atau menghapus migration yang sudah pernah dijalankan.
- Migration harus aman untuk tabel yang sudah berisi data: kolom baru `nullable` atau punya default; ganti nama kolom/tabel dengan `renameColumn`/`rename`, bukan hapus lalu buat ulang; ubah tipe kolom hanya bila data lama pasti muat dan terkonversi.
- Menghapus kolom/tabel atau memindah data: salin dulu datanya ke tempat baru di migration yang sama (transaksi bila perlu), baru hapus yang lama. Jika ada data yang memang akan dibuang, **tanya pengguna dulu**.
- Foreign key memakai `nullOnDelete()` atau `restrictOnDelete()`; `cascadeOnDelete()` hanya untuk data yang sepenuhnya milik induknya (mis. profil milik user).
- `down()` hanya membatalkan apa yang ditambahkan migration itu.
- Jangan jalankan `migrate:fresh`, `migrate:reset`, `migrate:rollback`, atau `db:wipe` di database `ikapnl` tanpa izin pengguna; test memakai `ikapnl_testing`. Sebelum migration yang mengubah/menghapus data di database berisi, buat backup (`mysqldump`).
- Migration yang memindah atau mengubah data diuji dulu di salinan database berisi data (mis. hasil `mysqldump` dimuat ke database sementara): jalankan `migrate`, periksa jumlah baris & isinya tetap, lalu baru jalankan di `ikapnl`.

### Notifikasi
- **Tidak ada fitur notifikasi**; email hanya verifikasi email & reset password. Satu-satunya penanda adalah bulatan merah permintaan rekomendasi (`auth.user.has_pending_recommendations`).
- **Tidak ada audit trail / log aktivitas** (dihapus agar database tidak membengkak). Jangan menambah tabel log atau paket activitylog tanpa persetujuan pengguna.

## Perintah

| Keperluan | Perintah |
|---|---|
| Dev server (Laravel + Vite + queue) | `composer run dev` |
| Feature test (DB MySQL `ikapnl_testing`) | `php artisan test` |
| Browser test (butuh build) | `composer test:browser` |
| Lint + format check | `npm run lint` (perbaiki otomatis: `npm run lint:fix`) |
| Type check | `npm run types` |
| Build | `npm run build` |
| Penjaga tanpa dark mode | `npm run check:no-dark` |
| Gaya PHP / analisis statis | `vendor/bin/pint --test` · `vendor/bin/phpstan analyse` |

Sebelum menyatakan perubahan selesai: `php artisan test && npm run lint && npm run types && npm run build && npm run check:no-dark`, plus Pint & PHPStan. Setiap fitur punya feature test Pest; perubahan tampilan dicek di 360, 768, 1024, dan 1280px.

## Deploy

- Produksi di **Dokploy (Docker Compose)**: `Dockerfile`, `docker-compose.yml`, `docker/`, `.env.production.example`; langkah lengkap di `docs/DEPLOY.md`. Container `app` menjalankan migration & seeder awal, `queue` dan `scheduler` memakai image yang sama.
- **Queue worker wajib berjalan** (`php artisan queue:work`) — evaluasi ulang pengajuan saat ambang batas rekomendasi diubah.
- **Scheduler wajib berjalan** (cron `* * * * * php artisan schedule:run`) — `recommendations:expire` (per jam), `jobs:close-expired` (00:05).
- `php artisan storage:link`; isi `MAIL_FROM_ADDRESS` dengan alamat kontak asli (dipakai tombol "Hubungi Admin").
- Superadmin dibuat oleh seeder dari `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD`.

## Catatan lingkungan lokal

- MySQL 8.0 di container Docker `ikapnl-mysql`, port **3307** (root tanpa password). Database `ikapnl` & `ikapnl_testing`. Jalankan `docker start ikapnl-mysql` bila mati.
- `/usr/bin/git` terblokir lisensi Xcode yang belum disetujui; pakai `DEVELOPER_DIR=/Library/Developer/CommandLineTools git …` atau setujui dengan `sudo xcodebuild -license`.
- Feature test memanggil `withoutVite()` (`tests/TestCase.php`) sehingga tidak butuh build. Browser test (`tests/Browser`, base `tests/BrowserTestCase.php`) butuh `npm run build` dan Chromium (`npx playwright install chromium`), dan selalu memakai aset build walaupun dev server hidup; screenshot kegagalan di `tests/Browser/Screenshots` (di-gitignore).
- Jangan buat data test dengan teks acak yang dipakai untuk pencarian/filter (Faker bisa menghasilkan kecocokan tak terduga) — kunci nilainya.
- Gambar sumber ada di `resources/images/` (tidak disajikan): `logo-ikapnl.png` → `public/images/logo-ikapnl-{256,512}.webp`, `public/favicon.ico`, `public/favicon-192.png`, `public/apple-touch-icon.png`; `campus-pnl.png` → `public/images/campus-pnl-{768,1280,1920}.webp` (hero beranda). Jika sumber diganti, buat ulang turunannya.
- CLI shadcn: periksa hasilnya — ia memakai pnpm (ada `pnpm-workspace.yaml`), menulis `import { cn } from "cn"`, dan menambahkan kelas `dark:`. Perbaiki ke `@/lib/utils`, hapus `dark:`, hapus `pnpm-lock.yaml`.
- Prop Inertia bersama yang kondisional harus selalu dikirim (bernilai `null` bila tidak berlaku), karena `Inertia::share` bisa terbawa antar-request. Prop bersama yang berubah tiap request (mis. `flash`) dibungkus `Inertia::always()`: partial reload (`only: [...]`) tidak memuat ulang prop lain, sehingga nilai lamanya tetap dipakai (dulu membuat toast muncul berulang).
- `lang/` dikecualikan dari Pint; `docs/` & `CLAUDE.md` dikecualikan dari formatter.
