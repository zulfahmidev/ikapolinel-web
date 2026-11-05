# Rancangan: Keanggotaan & Admin Komunitas

Tanggal: 2026-11-05 · Status: disetujui

Keputusan pengguna ditulis biasa. Keputusan yang diambil perancang (belum disetujui pengguna) ditandai **[Keputusan saya]**.

## 1. Maksud

Pengurus sebuah komunitas alumni (misalnya satu orang dari humas) perlu mengelola komunitasnya sendiri tanpa menjadi admin situs, seperti admin grup Facebook. Saat ini komunitas hanya halaman profil publik yang dibuat dan dikelola admin situs; komunitas belum punya anggota.

## 2. Tujuan

- Alumni terverifikasi dapat bergabung ke komunitas.
- Admin komunitas dapat mengelola anggota, profil komunitas, berita, dan acara komunitasnya langsung dari halaman komunitas.
- Peran admin berlaku per komunitas, tidak global.

## 3. Bukan tujuan

- Admin komunitas **tidak** mendapat akses admin panel.
- Belum ada kelola postingan lain (forum/diskusi) dan kelola struktural; rancangan ini hanya menyiapkan fondasi peran.
- Tidak ada pencatatan audit (fitur audit trail sudah dihapus dari kode).
- Tidak ada notifikasi (sesuai aturan proyek).
- Admin tidak dapat menambah anggota; anggota hanya bergabung sendiri.

## 4. Anti-tujuan

- Admin komunitas A dapat mengubah data komunitas B.
- Admin komunitas dapat mengubah atau menghapus konten yang bukan buatan komunitasnya.
- Data privat bocor lewat daftar anggota.

## 5. Peran

| Peran | Lingkup | Cara mendapatkan |
|---|---|---|
| Admin situs / superadmin | Seluruh situs | Sudah ada |
| Admin (komunitas) | Satu komunitas | Peran anggota diubah menjadi `admin` oleh admin komunitas lain atau admin situs |
| Anggota | Satu komunitas | Bergabung sendiri |

- Label tampilan peran komunitas: **"Admin"**; ditulis "Admin Komunitas" hanya di tempat yang bisa ambigu dengan admin situs. Nilai di basis data: `admin`.
- Peran komunitas disimpan di `community_members`, bukan di `roles` / `role_user`.
- Komunitas boleh tidak punya admin; admin situs tetap bisa mengelolanya lewat admin panel. Tidak ada aturan minimal satu admin.

## 6. Keanggotaan

- Hanya alumni terverifikasi (`alumni_profiles.status = verified`) yang dapat bergabung.
- Setiap komunitas punya setting **mode gabung** (`communities.join_mode`): `open` (langsung jadi anggota) atau `approval` (menunggu persetujuan admin komunitas). Default `open` agar komunitas lama tetap berfungsi. Admin komunitas mengubah setting ini.
- Admin tidak dapat menambah anggota.
- Anggota dapat keluar sendiri. Admin komunitas dapat mengeluarkan anggota.
- Menambah admin = mengubah `role` anggota menjadi `admin`; menurunkan = mengembalikan ke `member`. Dapat dilakukan admin komunitas dan admin situs.
- **[Keputusan saya]** Pengajuan yang ditolak, keluar sendiri, dan dikeluarkan menghapus barisnya; orang tersebut boleh mengajukan/bergabung lagi.
- **[Keputusan saya]** Admin yang keluar atau dikeluarkan otomatis kehilangan perannya karena barisnya dihapus.
- **[Keputusan saya]** Daftar anggota yang tampil di halaman komunitas hanya berisi anggota `active` dan mengikuti aturan privasi profil yang sudah ada (data disaring di backend lewat `ProfileResource`/`ProfilePolicy`). Jumlah anggota tampil untuk semua orang.

### Tabel `community_members` (baru)

| Kolom | Keterangan |
|---|---|
| `community_id` | FK ke `communities` |
| `user_id` | FK ke `users` |
| `role` | `member` / `admin` (enum PHP, label di `lang/id/enums.php`) |
| `status` | `pending` / `active` **[Keputusan saya: kolom ini dibutuhkan untuk mode persetujuan]** |
| timestamps | |

Unik per (`community_id`, `user_id`). Peran admin hanya berlaku bila `status = active`. Migration baru dan aman untuk data lama; `communities.join_mode` ditambahkan dengan default `open`. Komunitas yang dihapus (soft delete) menyembunyikan keanggotaannya.

## 7. Halaman komunitas

Tab di halaman komunitas: **Profil**, **Berita**, **Acara** (tetap terpisah seperti sekarang, beserta filternya), **Anggota**, dan **Pengaturan** (hanya tampil untuk admin komunitas itu). Admin komunitas mengelola langsung di tab tempat konten tampil, tanpa menu kelola terpisah. Semua tampilan memakai gaya situs (`components/site`), bukan shadcn. Akses dibatasi Policy per komunitas di backend; tombol dan menu admin hanya terlihat oleh admin komunitas itu, dan route aksinya mengembalikan 404 untuk pengguna lain.

### Tab Berita dan Acara
- Admin komunitas melihat tombol **Buat berita** / **Buat acara** di atas daftar.
- Kartu buatan komunitas punya menu **Sunting** dan **Hapus**; kartu buatan admin situs hanya punya menu **Lepas kaitan**.
- Form buat/sunting tampil di halaman sendiri (modal layar penuh di ponsel).
- **[Keputusan saya]** Konten `draft` hanya terlihat oleh admin komunitas itu di daftar, dengan penanda "Draf"; pengunjung hanya melihat yang `published`.

### Tab Anggota
- Satu daftar semua anggota `active` (lihat bagian 11), tanpa pembedaan admin. **[Keputusan saya]** Urut menurut tanggal gabung terbaru.
- Admin komunitas mengelola anggota di tab ini: setiap anggota punya tombol **Keluarkan** (dengan konfirmasi), hanya terlihat oleh admin komunitas itu.

### Tombol gabung
**[Keputusan saya]** Di kepala halaman komunitas (dekat nama), bukan di tab Anggota. Alumni terverifikasi yang belum menjadi anggota melihat **Gabung** (mode `open`) atau **Ajukan gabung** (mode `approval`); anggota melihat **Keluar**; pengaju melihat "Menunggu persetujuan" dengan tombol batal. Pengguna yang belum login atau belum terverifikasi tidak melihat tombol ini.

### Tab Pengaturan
Berisi empat bagian:
- **Profil**: deskripsi singkat, konten profil, foto, sampul, email & telepon kontak, tautan media sosial. **[Keputusan saya]** Nama, slug, dan kategori tetap hanya untuk admin situs.
- **Mode gabung**: `open` atau `approval`.
- **Permintaan bergabung**: daftar pengaju dengan tombol setujui / tolak.
- **Admin**: daftar admin saat ini dengan tombol **Cabut admin**, dan kolom pencarian untuk menambah admin. Pencarian hanya mencari di antara anggota `active` komunitas itu.

**[Keputusan saya]** Admin panel: form komunitas mendapat bagian anggota (daftar dan pengubah peran `member`/`admin`) agar admin situs dapat menunjuk admin pertama.

## 8. Berita & acara komunitas

- Admin komunitas membuat berita dan acara dari tab Berita dan Acara. Konten otomatis terkait ke komunitas itu lewat `community_posts` dan tidak dapat dikaitkan ke komunitas lain atau tanpa komunitas.
- Konten **langsung terbit** (tanpa persetujuan); admin sudah dipercaya.
- Konten komunitas **tampil di daftar umum** berita/acara dan beranda seperti konten lain; tidak ada tingkat tampil terpisah.
- Admin komunitas hanya dapat **menyunting dan menghapus konten yang dibuat di komunitasnya**. Konten buatan admin situs (walau terkait ke komunitasnya) tidak dapat disunting atau dihapus admin komunitas.
- Untuk konten admin situs yang terkait ke komunitasnya, admin komunitas dapat **melepas kaitan** (baris `community_posts`), bukan menghapus kontennya.
- Asal postingan disimpan di kolom baru **`community_posts.origin`** (enum `community` / `site`, default `site`):
  - `community`: dibuat di komunitas itu → admin komunitas boleh menyunting, dan **Hapus** menghapus kontennya.
  - `site`: konten situs yang dikaitkan ke komunitas → tidak boleh disunting, dan aksinya hanya **Lepas kaitan**.
  - Kaitan lama otomatis `site`. Tabel `news` dan `events` tidak berubah. Admin situs tetap dapat mengubah dan menghapus semua konten lewat admin panel, apa pun nilai `origin`.
  - Kaitan yang ditambahkan admin situs lewat admin panel selalu `site`; menyimpan form admin panel tidak mengubah `origin` kaitan yang sudah ada.
- **[Keputusan saya]** Form berita/acara untuk admin komunitas lebih ringkas dari form admin panel: tanpa pilihan komunitas terkait. Kategori berita tetap bisa dipilih.
- **[Keputusan saya]** Admin komunitas tidak dapat mengubah `origin`, dan konten komunitas tampil di daftar umum dengan tampilan kartu yang sama seperti sekarang.

## 9. Ketentuan teknis

- Teks tampil via `lang/id.json` / `lang/id/enums.php`; kode dan nama dalam bahasa Inggris.
- Tanpa `dark:`; warna lewat token; responsif mulai 360px.
- Setiap fitur punya feature test Pest, termasuk uji bahwa admin komunitas A ditolak mengelola komunitas B.
- `docs/DESIGN.md` diperbarui di perubahan yang sama saat implementasi; `CLAUDE.md` saat ini masih menyebut audit trail yang sudah tidak ada (di luar cakupan ini).

## 10. Tahapan (usulan, dapat diubah pembangun)

1. Keanggotaan: tabel, gabung/keluar, mode gabung, peran, tab Anggota, Pengaturan (permintaan, admin), tombol Keluarkan di tab Anggota, bagian anggota di admin panel.
2. Pengaturan → Profil, serta tombol buat/sunting/hapus di tab Berita dan Acara (termasuk `community_posts.origin` dan lepas kaitan).

## 11. Ketentuan tambahan

Semuanya **[Keputusan saya]**.

- **Daftar untuk admin komunitas:** di tab Anggota (untuk tombol Keluarkan) dan di Pengaturan (permintaan, admin), admin komunitas melihat nama, foto, dan tanggal gabung semua anggota dan pengaju, tanpa memperhatikan privasi profil, karena butuh untuk menyetujui atau mengeluarkan. Tidak ada data profil lain yang dikirim. Daftar anggota publik hanya menampilkan anggota `active` dengan profil yang boleh dilihat penonton; jumlah anggota menghitung semua anggota `active`.
- **Alumni tidak lagi terverifikasi:** keanggotaan dan peran tidak diubah, dan `AlumniVerificationService` tidak menyentuh `community_members`. Verifikasi hanya diperiksa saat bergabung.
- **Form berita/acara komunitas:** "langsung terbit" berarti tanpa persetujuan admin situs. Admin komunitas tetap memilih status `draft`/`published` seperti form admin panel, sehingga menurunkan terbitan cukup dengan mengubah ke `draft`. Slug dibuat otomatis dan tidak dapat diubah. Field lain mengikuti form admin panel, kecuali pilihan komunitas terkait.
- **`origin`:** bernilai `community` hanya untuk kaitan yang dibuat lewat tab Berita dan Acara komunitas. Form admin panel tidak menampilkannya. Komunitas hanya soft delete, sehingga kaitan dan `origin` tetap ada.
- **Profil:** daftar field yang dapat disunting admin komunitas persis seperti di bagian 7; tidak ada field lain.
- **Pengguna bukan admin:** semua route aksi admin komunitas mengembalikan 404.
- **Admin keluar atau menurunkan diri:** diizinkan, termasuk admin terakhir.
- **Mengganti mode gabung:** pengajuan `pending` yang ada tetap `pending` dan tetap bisa disetujui atau ditolak; anggota `active` tidak berubah.

## 12. Diserahkan ke pembangun

Struktur route dan komponen halaman komunitas, nama Policy dan enum, desain tampilan rinci menurut `docs/DESIGN.md` bagian 3, urutan migration, dan cakupan uji.
