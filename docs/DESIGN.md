# Desain Website IKAPNL

**Ikatan Alumni Politeknik Negeri Lhokseumawe**

Dokumen ini menggambarkan website IKAPNL **sebagaimana adanya saat ini**: fitur, alur, tampilan, data, dan aturan akses. Setiap perubahan fitur atau tampilan ikut memperbarui dokumen ini.

Terakhir diperbarui: 6 November 2026

---

## 1. Ringkasan

Website resmi IKAPNL sebagai pusat informasi dan jejaring alumni Politeknik Negeri Lhokseumawe (PNL):

1. **Berita** — kabar alumni & kampus.
2. **Acara** — agenda kegiatan alumni.
3. **Komunitas** — profil komunitas alumni beserta berita, acara, dan anggotanya; dikelola admin situs dan admin komunitas.
4. **Lowongan Kerja** — informasi lowongan untuk alumni.
5. **Profil Pengguna** — profil ala LinkedIn untuk setiap pengguna terdaftar.
6. **Verifikasi Alumni** — status alumni didapat lewat rekomendasi sesama alumni atau verifikasi admin.
7. **Direktori Alumni** — daftar alumni terverifikasi, hanya untuk sesama alumni terverifikasi.
8. **Admin Panel** — pengelolaan konten, pengguna, verifikasi, master data, dan pengaturan.

### Di luar cakupan

- Pendaftaran/RSVP acara di dalam website (hanya tautan pendaftaran eksternal).
- Forum atau postingan anggota di komunitas.
- Konten buatan pengguna: berita & acara hanya dibuat admin situs dan admin komunitas (untuk komunitasnya); komunitas dan lowongan hanya dibuat admin situs.
- Fitur sosial selain profil: koneksi/follow, feed, postingan, endorsement, chat.
- Impor data alumni dan undangan registrasi ke alumni yang belum punya akun.
- Notifikasi (lonceng di website maupun email pemberitahuan). Email yang ada hanya verifikasi email & reset password.
- Mode gelap.
- Website berbahasa Inggris (UI hanya Bahasa Indonesia).
- Autentikasi dua langkah, login passkey, dan hapus akun mandiri.
- Pembayaran (iuran, donasi) dan aplikasi mobile.

---

## 2. Peran & Hak Akses

| Peran | Cara mendapatkan | Kemampuan |
|---|---|---|
| **Tamu** | Tidak login | Melihat beranda, berita, acara, komunitas, lowongan, halaman Tentang. |
| **Pengguna** | Registrasi + verifikasi email | Kemampuan tamu + melengkapi profil, mengatur privasi, mengajukan verifikasi alumni. |
| **Alumni terverifikasi** | Verifikasi alumni berhasil | Kemampuan pengguna + direktori & profil alumni lain, tampil di direktori, memberi rekomendasi, bergabung ke komunitas. |
| **Admin komunitas** | Anggota komunitas yang perannya diubah menjadi `admin` oleh admin komunitas tersebut atau admin situs | Untuk komunitas itu saja: mengelola anggota, profil, berita, dan acara dari halaman komunitas (lihat 4.4). Tidak punya akses admin panel. |
| **Admin** | Akun terdaftar yang ditambahkan superadmin | Admin panel: konten, pengguna, verifikasi alumni, master data, pengaturan. |
| **Superadmin** | Dibuat dari seeder atau console command | Kemampuan admin + kelola admin. |

- Role hanya `admin` dan `superadmin`, disimpan di tabel `roles` + pivot `role_user`. Pengguna biasa tidak punya baris role. Superadmin otomatis memiliki semua hak admin.
- Status alumni **bukan role**: ditentukan oleh `alumni_profiles.status = verified`. Admin tidak harus alumni, tetapi boleh sekaligus alumni.
- Peran komunitas (`member`, `admin`) disimpan per komunitas di `community_members`, bukan di `roles`. Seseorang bisa admin di satu komunitas dan anggota biasa di komunitas lain. Label perannya "Admin" ("Admin Komunitas" di admin panel). Komunitas boleh tidak punya admin; admin situs tetap mengelolanya lewat admin panel.

### 2.1 Pengelolaan admin

1. Superadmin dibuat oleh seeder dari `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` di `.env`. Setelah login pertama ia **wajib mengganti password**: semua halaman diarahkan ke Pengaturan → Password sampai password diganti (reset password lewat email juga dianggap mengganti).
2. Calon admin registrasi seperti pengguna biasa dan memverifikasi emailnya.
3. Di **Kelola Admin** (`/admin/admins`), superadmin memasukkan email akun tersebut. Ditolak bila email belum terdaftar, belum diverifikasi, atau sudah admin.
4. Superadmin dapat **mencabut** admin; akun kembali menjadi pengguna biasa tanpa mengubah profil maupun status alumninya.
5. Role superadmin tidak bisa diberikan atau dicabut lewat UI, hanya lewat `php artisan app:make-superadmin {email}`.

---

## 3. Tampilan

### 3.1 Bahasa & format

- Semua teks yang tampil ke pengguna dalam **Bahasa Indonesia** (termasuk pesan validasi). Kode, URL, nama route, tabel, dan kolom dalam Bahasa Inggris.
- Tanggal, angka, dan mata uang memakai format `id-ID` (mis. "1 November 2026", "Rp 5.000.000").
- Waktu ditampilkan dalam **WIB** (Asia/Jakarta), apa pun zona waktu perangkat pengunjung.

### 3.2 Identitas

- **Logo**: lambang Politeknik Negeri Lhokseumawe (perisai kuning) diikuti nama dua baris — **IKATAN ALUMNI** (besar, tebal) dan **POLITEKNIK NEGERI LHOKSEUMAWE** (kecil) — dengan huruf kapital. Tampil di navbar, menu ponsel, bagian atas kartu halaman autentikasi, dan footer (teks putih di atas hitam arang). Logo menautkan ke beranda.
- Sidebar admin memakai lambang yang sama dengan teks "IKAPNL / Admin Panel".
- **Favicon** dan ikon layar utama (Apple touch icon, berlatar putih) memakai lambang yang sama.

### 3.3 Warna

| Warna | Hex | Token |
|---|---|---|
| Kuning emas | `#F7C600` | `primary` |
| Emas tua | `#C99A00` | `primary-dark` |
| Hitam arang | `#1A1A1A` | `ink` |
| Abu-abu gelap | `#4A4A4A` | `body` |
| Abu-abu muda | `#F4F4F4` | `surface` |
| Putih | `#FFFFFF` | `background` |
| Abu-abu garis | `#E5E5E5` | `border` — garis pemisah, border input & kartu |
| Merah | `#DC2626` | `destructive` — error, aksi hapus, bulatan merah |
| Hijau | `#16A34A` | `success` — pesan berhasil, tanda ✓ |

Prinsip:
- **Kuning adalah aksen**, bukan latar: kira-kira 60% putih/abu muda, 30% hitam arang, 10% kuning.
- **Satu tombol kuning per area**; aksi lain memakai tombol hitam atau outline.
- **Teks di atas kuning selalu hitam arang**, tidak pernah putih.
- **Emas tua tidak dipakai sebagai teks di latar terang** (hanya hover, border, ikon; sebagai teks hanya di atas hitam arang).
- Teks penting `ink`, teks pendukung `body`; tidak ada teks yang lebih terang dari `body`.
- Warna hanya lewat token, tidak ada kode warna langsung di komponen.

| Elemen | Latar | Teks / ikon | Aksen & state |
|---|---|---|---|
| Navbar | Putih, border bawah | Menu `ink` | Menu aktif: garis bawah kuning 2px |
| Hero beranda | Foto kampus dengan lapisan hitam arang ±70% | Judul putih, subjudul `surface` | Kata kunci kuning; satu tombol kuning; angka statistik dengan garis kiri kuning |
| Section halaman | Bergantian putih dan `surface` | Judul `ink`, paragraf `body` | Garis aksen kuning 40×4px di atas judul |
| Section ajakan (CTA) | Kuning | `ink` | Tombol hitam arang dan tombol bergaris hitam |
| Footer | Hitam arang | Teks `surface`, judul kolom kuning. Kolom logo: tagline "Mari tumbuh dengan terhubung sesama Alumni Politeknik Negeri Lhokseumawe" dan empat ikon media sosial bulat (Instagram, Facebook, X, LinkedIn) yang membuka akun IKAPNL di tab baru. Lalu tiga kolom: **Navigasi** (menu utama), **Komunitas** (5 komunitas terbaru + "Lihat semua"), **Kontak** (email admin + "Lhokseumawe, Aceh") | Hover tautan: kuning |
| Tombol utama | Kuning | `ink` | Hover `primary-dark`; disabled `surface` + teks `body` |
| Tombol sekunder | Hitam arang | Putih | Hover `body` |
| Tombol outline | Transparan, border `ink` | `ink` | Hover latar `surface` |
| Tombol hapus | `destructive` | Putih | Hanya aksi berbahaya |
| Tautan dalam konten | — | `ink`, garis bawah kuning | Hover garis bawah `primary-dark` |
| Kartu | Putih | Judul `ink`, meta `body` | Border `border`; hover border `primary-dark` + bayangan halus |
| Label kategori / komunitas | `surface` | `ink` | Tidak memakai kuning |
| Kotak tanggal acara (detail acara, widget Acara Terdekat) | Hitam arang | Tanggal kuning, bulan putih | — |
| Badge Alumni Terverifikasi | Kuning | Ikon centang & teks `ink` | Hanya untuk badge ini |
| Input form | Putih | `ink`, placeholder `body` | Fokus: border `ink` + ring kuning; error: `destructive` |
| Chip email perekomendasi | `surface` | `ink` | Valid: ✓ `success`; tidak valid: border `destructive` |
| Fokus keyboard | — | — | Outline 2px `ink` dengan offset 2px |
| Sampul profil default | Gradien `ink` → `body` dengan garis kuning tipis diagonal | — | Bila belum ada sampul |
| Foto profil default | Kuning | Inisial nama `ink` | — |

Admin panel memakai palet yang sama: sidebar hitam arang dengan menu aktif berlatar `body` dan garis kiri kuning, area konten `surface`, kartu & tabel putih, kuning hanya untuk tombol aksi utama per halaman.

Kombinasi yang dilarang karena kontras rendah: teks putih di atas kuning (±1,6:1) dan teks emas tua di atas putih (±2,6:1).

### 3.4 Ciri visual situs

| Aspek | Ketentuan |
|---|---|
| Huruf | **Plus Jakarta Sans** (self-host), juga di admin panel. Judul 700–800 dengan tracking rapat; isi 400–500, dasar 16px, line-height 1.6 |
| Sudut | Tombol & input 8px, kartu 12px, avatar bulat, badge berbentuk pil |
| Garis aksen | Garis kuning 40×4px di atas judul section |
| Bayangan | Minim; hanya saat hover kartu dan pada modal/dropdown |
| Kepadatan | Jarak antar section 48px (ponsel) hingga 64–96px (desktop); kontainer maks. 1200px |
| Ikon | `lucide-react`, stroke 1.75, 20px |
| Gerak | Transisi 150–200ms; modal fade + naik 8px; menghormati `prefers-reduced-motion` |

### 3.5 Komponen

- **Situs publik & halaman pengguna** memakai pustaka komponen sendiri (`components/site`, `components/profile`, `components/alumni`) di atas primitive Radix tanpa gaya. Komponen admin (shadcn/ui) tidak dipakai di luar `/admin`.
- **Admin panel** memakai shadcn/ui.

| Kelompok (situs) | Komponen |
|---|---|
| Dasar | `Button` (`primary`, `dark`, `outline`, `ghost`, `danger`; `sm`/`md`/`lg`; loading), `IconButton`, `TextLink`, `Container`, `SectionHeading` |
| Form | `Field`, `TextInput`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `Switch`, `MonthYearPicker`, `TagInput`, `EmailChipInput`, `ImagePicker` (pilih gambar lalu crop sesuai rasio) |
| Overlay | `Modal` (layar penuh di ponsel), `Drawer`, `Dropdown`, `Popover`, `Tooltip`, `ConfirmModal` |
| Tampilan data | `Card`, `Avatar`, `Badge`, `Tag`, `Chip`, `VerifiedBadge`, `DateBadge`, `ProgressBar`, `Stepper`, `Tabs`, `Pagination`, `EmptyState`, `Skeleton` |
| Umpan balik | `Alert`, `Toast` (dari flash message) |
| Navigasi | `SiteNavbar`, `UserMenu`, `MobileNav`, `SiteFooter`, `SideNav`, `IndicatorDot` |
| Konten | `NewsCard`, `EventCard`, `JobCard`, `CommunityCard`, `AlumniCard`, `ProseContent` |

### 3.6 Responsif

- Mobile-first; diuji pada lebar **360, 768, 1024, dan 1280px**. Tidak ada scroll horizontal mulai 360px (kecuali di dalam tabel admin yang memang bisa digeser).
- Jarak tepi kontainer 16 / 24 / 32px (ponsel / tablet / desktop).
- Area sentuh minimal 44×44px.
- Hover bukan satu-satunya cara mengakses informasi (mis. kartu pratinjau chip email juga muncul saat diketuk).
- Form satu kolom di ponsel.
- Deretan tab (`Tabs`) dan pill yang lebih lebar dari layar bisa digeser ke samping; tab/pill yang aktif otomatis digeser agar terlihat penuh, termasuk setelah ukuran layar berubah.

| Bagian | Ponsel | Tablet (`md`) | Desktop (`lg`+) |
|---|---|---|---|
| Navbar situs | Logo + ☰ membuka `Drawer` | Sama dengan ponsel | Menu lengkap + avatar |
| Beranda | Hero setinggi layar, statistik 2×2; 1 kolom; berita & acara berupa carousel geser | Grid 2 kolom | Statistik 4 kolom; berita, acara & komunitas 3 kolom; lowongan 2 kolom |
| Daftar berita & komunitas | 1 kolom | 2 kolom | 3 kolom |
| Daftar acara | 1 kolom | 2 kolom | 2 kolom |
| Daftar lowongan | 1 kolom; filter di `Drawer` | 2 kolom; filter di `Drawer` | Filter di kiri + 2 kolom |
| Detail berita | 1 kolom, sampul penuh | 1 kolom | 1 kolom; berita terkait di bawah |
| Detail acara & lowongan | 1 kolom, kartu info di atas konten (lowongan) | 1 kolom | Konten + kartu info di samping |
| Profil Saya / profil alumni | 1 kolom berurutan prioritas | 1 kolom | Konten + kolom samping |
| Modal | Layar penuh, tombol aksi di bawah | Tengah | Tengah |
| Direktori alumni | 1 kolom, filter di `Drawer` | 2 kolom | Filter di kiri + grid 3 kolom |
| Pengaturan | `SideNav` jadi tab horizontal | Sama dengan ponsel | `SideNav` di kiri |
| Admin: sidebar | Tersembunyi, dibuka sebagai `Sheet` | Sama dengan ponsel | Tetap, bisa diciutkan ke ikon |
| Admin: tabel | Kolom penting saja; bisa digeser | Kolom lebih lengkap | Semua kolom |
| Admin: form | 1 kolom; panel pengaturan di bawah konten; tombol Simpan juga di bawah | 1 kolom | Dua kolom (konten + panel samping) |
| Admin: toolbar editor | Tombol utama + menu "⋯" | Lengkap | Lengkap |

### 3.7 Tanpa mode gelap

Website hanya bertampilan terang, tidak mengikuti mode gelap sistem operasi, dan tidak punya pengaturan tema.

---

## 4. Halaman Publik

### 4.1 Beranda (`/`)

1. **Hero** setinggi layar (di bawah navbar) dengan latar foto udara kampus PNL berlapis hitam arang: judul dengan kata kunci kuning, subjudul, satu tombol kuning ("Daftar sekarang" untuk tamu, "Profil Saya" untuk yang login), lalu empat statistik (angka saja, 2 kolom di ponsel, 4 kolom di desktop):
   - **Alumni Terdaftar** — jumlah alumni terverifikasi.
   - **Lowongan Aktif** — lowongan yang sedang dibuka.
   - **Acara Tahunan** — acara terbit yang dimulai pada tahun berjalan.
   - **Komunitas** — jumlah komunitas.
2. **Berita Terbaru** (3), **Acara Terdekat** (3), **Lowongan Terbaru** (4, dalam 2 kolom × 2 baris), **Komunitas Alumni** (6) — masing-masing dengan tautan "Lihat semua"; section tanpa isi tidak ditampilkan. Latar bergantian putih/`surface`.
3. **Section ajakan** kuning, tersusun dari atas ke bawah di tengah: judul ajakan "Bergabunglah dengan Jejaring Alumni PNL", subjudul tentang manfaat bergabung, tiga poin manfaat berikon (Direktori alumni terverifikasi, Info lowongan kerja, Acara & komunitas alumni), lalu dua tombol:
   - Tombol hitam: **Bergabung Sekarang** ke registrasi (tamu) atau **Verifikasi Status Alumni** ke Profil Saya (pengguna belum terverifikasi); tidak tampil untuk alumni terverifikasi.
   - Tombol bergaris hitam **Lihat Alumni** ke `/alumni` (menjadi tombol hitam bagi alumni terverifikasi).

### 4.2 Berita (`/news`, `/news/{slug}`)

- Field: judul, slug, ringkasan (maks. 300), konten rich text, gambar sampul (16:9), kategori (opsional), komunitas terkait (opsional, bisa lebih dari satu), status `draft`/`published`, tanggal terbit.
- Berita tampil di publik bila `published` dan tanggal terbitnya sudah lewat. Terbit tanpa tanggal → tanggal terbit = saat itu. Tanggal di masa depan → berita terjadwal.
- Daftar: filter kategori, pencarian judul, grid 1/2/3 kolom, 12 per halaman, terbaru di atas.
- Kartu: sampul, kategori, tanggal terbit, judul, ringkasan (tanpa informasi komunitas).
- Detail: kategori, tanggal terbit, judul, ringkasan, sampul, konten, label komunitas (tautan ke komunitasnya), dan 3 berita terkait dari kategori yang sama (atau berita terbaru bila tanpa kategori). Draf → 404.
- Berita yang terkait komunitas juga tampil di halaman setiap komunitas tersebut.

### 4.3 Acara (`/events`, `/events/{slug}`)

- Field: judul, slug, deskripsi rich text, gambar sampul (16:9), waktu mulai & selesai (selesai harus setelah mulai), tipe lokasi `offline`/`online`/`hybrid`, nama tempat, alamat, tautan acara daring, tautan pendaftaran eksternal (opsional), komunitas terkait, status `draft`/`published`.
- Nama tempat & alamat hanya untuk luring/hibrida, tautan daring hanya untuk daring/hibrida; semuanya opsional.
- Daftar: satu baris berisi pencarian judul dan dua dropdown (di ponsel bertumpuk), lalu grid 1/2/3 kolom:
  - **Status**: **Akan datang** (bawaan; belum selesai, termasuk yang sedang berlangsung; terdekat di atas), **Sedang berlangsung** (sudah mulai dan belum selesai), **Sudah lewat** (terbaru di atas).
  - **Tipe lokasi**: semua, Luring, Daring, Hibrida.
  - Filter tersimpan di URL (`?status=past&location=online&search=…`; status bawaan tidak ditulis); nilai yang tidak dikenal diabaikan. Tombol "Hapus filter" muncul bila ada filter aktif.
- Kartu: sampul 16:9 (ikon kalender di latar `surface` bila kosong), judul, lalu tiga baris teks berikon: tanggal ("Sabtu, 12 Desember 2026"; acara beberapa hari: "12 Desember 2026 – 14 Desember 2026"), jam ("09.00 – 12.00 WIB"), dan lokasi (tanpa informasi komunitas). Acara yang sudah selesai: kartu berlatar `surface` dan sampul memudar.
- Detail: sampul (16:9 di semua ukuran layar), kotak tanggal, judul, penanda "Sedang berlangsung", deskripsi, label komunitas, dan kartu info (tanggal, jam, lokasi, tautan daring, tombol **Daftar**). Setelah acara selesai muncul keterangan "Acara ini sudah selesai" dan tombol daftar/tautan daring disembunyikan. Draf → 404.

### 4.4 Komunitas (`/communities`, `/communities/{slug}`)

- Field: nama, tagline (opsional, maks. 120 — kalimat singkat di bawah nama), slug, kategori (wajib, satu per komunitas), foto profil (1:1), gambar sampul (3:1), deskripsi (wajib, teks biasa maks. 2.000; baris baru dipertahankan saat tampil), email & telepon kontak, tautan media sosial (website, Instagram, Facebook, X, LinkedIn, YouTube, TikTok).
- Tidak ada status draft: komunitas langsung tampil setelah disimpan.
- Kategori dikelola admin (bawaan: Jurusan, Regional, Profesional). Komunitas tanpa kategori (dibuat sebelum ada kategori, atau kategorinya dihapus) tetap tampil.
- Daftar: satu baris berisi pencarian nama komunitas dan dropdown **Kategori** ("Semua kategori" lalu setiap kategori urut abjad; di ponsel bertumpuk). Filter tersimpan di URL (`?category=regional&search=…`); slug yang tidak dikenal diabaikan. Tombol "Hapus filter" muncul bila ada filter aktif; tanpa hasil menampilkan `EmptyState` "Tidak ada komunitas yang cocok". Di bawahnya kartu komunitas (grid 1/2/3 kolom): sampul 3:1 (hitam arang bila kosong), foto profil bulat menumpuk di tepi bawah sampul, nama, tagline (atau deskripsi bila tagline kosong; maks. 2 baris), lalu label kategori. Kartu yang sama dipakai di beranda.
- Detail, di bawah 1024px (ponsel & tablet): sampul (3:1; di ponsel selebar layar dan menempel ke navbar, di tablet selebar konten, berjarak 24px dari navbar, dengan keempat sudut membulat), foto profil bulat menumpuk di tepi bawah sampul (di tablet bergeser 32px ke dalam dari tepi kiri sampul), lalu di bawah foto tersusun ke bawah dan rata kiri dengan foto: nama, tagline (bila ada), baris info (ikon + nama kategori sebagai tautan ke daftar yang tersaring kategori itu, titik pemisah, ikon + jumlah anggota aktif, mis. "Jurusan · 24 anggota"; tanpa kategori hanya jumlah anggota), dan tombol keanggotaan; setelah itu `Tabs`.
- Detail, mulai 1024px (laptop & PC): dua kolom, berjarak 24px dari navbar.
  - **Kolom kiri** (380px): sampul 3:1 selebar kolom dengan sudut membulat, foto profil (96px) menumpuk di tepi bawah sampul, nama, tagline, baris info, tombol keanggotaan, lalu bagian **Tentang** (judul "Tentang komunitas", deskripsi, dan kartu kontak & media sosial). Kolom ini sticky di bawah navbar saat kolom kanan lebih panjang; bila kolom kiri lebih tinggi dari layar, ia ikut tergulir sampai bagian bawahnya terlihat lalu menempel di sana.
  - **Kolom kanan**: `Tabs` tanpa tab Tentang; tab bawaan Struktur. Grid kartu di kolom ini maksimal 2 kolom, dan dropdown filter Berita/Acara berada di bawah kotak pencarian.
- Tab (urutan di ponsel & tablet: Tentang, Struktur, Berita, Acara, Anggota, Pengaturan):
  - **Tentang** (default, hanya di bawah 1024px) — judul "Tentang komunitas" dan deskripsi, lalu kartu kontak & media sosial di bawahnya.
  - **Struktur** — susunan pengurus, terlihat oleh semua orang termasuk tamu. Satu baris per pengurus: foto, nama (tautan ke profil bila boleh dilihat), dan nama struktural di bawahnya. Pengurus dari struktural bawahan tampil menjorok di bawah atasannya dengan garis kiri. Urutan mengikuti urutan struktural yang diatur admin komunitas; pemegang satu struktural yang sama urut sesuai waktu ditambahkan. Struktural tanpa pengurus tidak ditampilkan (bawahannya naik satu tingkat). Bila belum ada pengurus: `EmptyState` "Struktur pengurus belum diisi".
  - **Berita** (dengan jumlah seluruh berita) — pencarian judul dan dropdown kategori (seperti halaman Berita), lalu berita terkait (grid 1/2 kolom), terbaru di atas.
  - **Acara** (dengan jumlah seluruh acara) — pencarian judul, dropdown status (bawaan "Semua status": acara akan datang di atas, lalu yang sudah lewat; atau Akan datang / Sedang berlangsung / Sudah lewat) dan tipe lokasi, lalu kartu acara (grid 1/2 kolom).
  - **Anggota** (dengan jumlah anggota aktif) — satu daftar anggota aktif (grid 1/2 kolom: foto, nama; tautan ke profil bila boleh dilihat), terbaru bergabung di atas, tanpa pembedaan admin. Daftar mengikuti hak lihat profil (5.4): tamu hanya melihat jumlah anggota dan ajakan masuk, pengguna login yang belum terverifikasi hanya melihat dirinya sendiri (atau jumlah anggota bila ia bukan anggota), alumni terverifikasi melihat anggota yang terverifikasi, admin situs melihat semua. Jumlah di tab selalu menghitung semua anggota aktif.
  - **Pengaturan** — hanya tampil untuk admin komunitas itu (lihat di bawah).
  - Tab yang terbuka tersimpan di URL (`?tab=structure`, `news`, `events`, `members`, `settings`; tanpa parameter = Tentang di ponsel & tablet, Struktur mulai 1024px).
  - Filter tiap tab tersimpan di URL dengan awalan (`news_search`, `news_category`, `events_search`, `events_status`, `events_location`) dan tetap berlaku saat berpindah tab; tombol "Hapus filter" muncul bila ada filter aktif, dan hasil kosong menampilkan `EmptyState` "Tidak ada berita/acara yang cocok…".
  - Tab kosong menampilkan `EmptyState`.
- Komunitas yang dihapus disembunyikan; berita & acaranya tetap ada, hanya kaitannya tidak ditampilkan.

#### Keanggotaan

- Di bawah baris info, alumni terverifikasi yang belum menjadi anggota melihat tombol **Gabung** (mode langsung) atau **Ajukan gabung** (mode persetujuan). Anggota melihat **Keluar**; pengaju melihat "Menunggu persetujuan" dan **Batalkan permintaan**. Keluar dan membatalkan memakai konfirmasi. Tamu dan pengguna yang belum terverifikasi tidak melihat tombol.
- **Cara bergabung** diatur per komunitas: langsung jadi anggota (bawaan) atau dengan persetujuan admin komunitas. Mengganti cara bergabung tidak mengubah permintaan yang masih menunggu.
- Anggota hanya bergabung sendiri; admin tidak bisa menambah anggota. Keluar, ditolak, atau dikeluarkan menghapus keanggotaan, dan orang tersebut boleh bergabung lagi.
- Keanggotaan tetap berlaku walau status alumni seseorang kemudian berubah; status alumni hanya diperiksa saat bergabung.

#### Admin komunitas

Admin komunitas mengelola komunitasnya langsung di halaman komunitas; tombol dan menu kelola hanya terlihat olehnya, dan aksi kelola oleh orang lain menghasilkan 404. Admin boleh mencabut perannya sendiri atau keluar, termasuk admin terakhir.

- **Tab Struktur**: struktur pengurus disusun bebas per komunitas dari **struktural** (nama bebas maks. 100 karakter, mis. "Ketua Umum", "Kabid Pemrograman", "Anggota Bidang Pemrograman") yang boleh punya satu **atasan** (struktural lain di komunitas yang sama), maksimal 3 tingkat. Tiap struktural diisi nol atau lebih **pengurus**, dipilih dari anggota aktif komunitas (termasuk admin); satu orang boleh memegang beberapa struktural, tetapi tidak dua kali di struktural yang sama.
  - Tombol **Tambah struktural** di atas daftar membuka modal: **Nama struktural** (wajib) dan **Atasan** (dropdown "Tanpa atasan" lalu struktural yang masih muat dalam 3 tingkat, menjorok sesuai tingkatnya).
  - Setiap struktural tampil sebagai kartu (bawahan menjorok di bawah atasannya dengan garis kiri) berisi nama struktural, daftar pengurusnya (foto, nama, tombol **Lepas** dengan konfirmasi; atau teks "Belum diisi"), dan tombol **Tambah pengurus**. Struktural kosong tetap terlihat oleh admin komunitas.
  - **Tambah pengurus** membuka modal pencarian nama anggota aktif (menampilkan "Mencari…", pesan bila gagal, dan "Tidak ada anggota yang cocok"); tiap hasil punya tombol **Pilih**, atau teks "Sudah menjabat" bila orang itu sudah memegang struktural tersebut.
  - Menu "⋯" tiap struktural: **Ubah** (modal yang sama, berisi nama & atasan; struktural yang dipindah ke atasan lain masuk di urutan terakhir bersama seluruh bawahannya), **Tambah bawahan** (modal tambah dengan atasan terisi; tidak ada di tingkat ke-3), **Naikkan** / **Turunkan** (di antara struktural yang atasannya sama), dan **Hapus** (konfirmasi; pengurusnya ikut dilepas). Struktural yang masih punya bawahan tidak dapat dihapus — muncul pesan "Struktural ini masih punya bawahan. Pindahkan atau hapus bawahannya terlebih dahulu."
  - Pengurus yang keluar atau dikeluarkan dari komunitas otomatis lepas dari semua strukturalnya.
- **Tab Anggota**: setiap anggota punya tombol **Keluarkan** (dengan konfirmasi). Admin melihat semua anggota aktif tanpa memperhatikan privasi profil (hanya nama, foto, dan tanggal bergabung).
- **Tab Berita / Acara**: tombol **Buat berita** / **Buat acara** di atas daftar. Di bawah tiap kartu: penanda **Draf** (status draf) atau **Terjadwal** (berita terbit dengan tanggal terbit yang belum tiba) dan menu "⋯":
  - konten yang dibuat di komunitas ini: **Sunting** dan **Hapus** (menghapus kontennya);
  - konten situs yang dikaitkan ke komunitas: **Lepas kaitan** saja (konten tetap ada dan tetap tampil di komunitas lain).
  Draf dan konten terjadwal hanya terlihat oleh admin komunitas itu, dan hanya untuk konten yang dibuat di komunitasnya. Kartunya membuka form sunting. Jumlah di tab hanya menghitung konten yang tampil ke publik.
- **Form berita/acara** (halaman sendiri, `/communities/{slug}/news/create`, `…/news/{news}/edit`, dan padanannya untuk `events`): field sama dengan form admin panel kecuali slug (dibuat otomatis) dan komunitas terkait (selalu komunitas ini saja). Berita: judul, ringkasan, konten, status (Terbit/Draf), tanggal terbit (opsional), kategori, sampul. Acara: judul, deskripsi, mulai & selesai, tipe lokasi, nama tempat & alamat (luring/hibrida), tautan daring (daring/hibrida), tautan pendaftaran, status, sampul. Konten langsung terbit tanpa persetujuan admin situs dan tampil di daftar berita/acara umum seperti konten lain.
- **Tab Pengaturan** dibagi tiga bagian, dipilih lewat deretan tombol pill di atas isi: pill aktif hitam arang dengan teks putih, lainnya `surface`; ikon tampil mulai `sm`. Di ponsel deretan pill bisa digeser (pill yang terbuka digeser agar terlihat; "Permintaan bergabung" disingkat "Permintaan"). Bagian yang terbuka tersimpan di URL (`?tab=settings&section=requests` / `admins`; bawaan Umum):
  - **Umum** — kartu **Profil komunitas** (gambar sampul, foto profil, tagline, deskripsi dengan penghitung karakter, email & telepon kontak, tautan media sosial; nama, slug, dan kategori hanya dapat diubah admin situs) dan kartu **Cara bergabung** (langsung atau dengan persetujuan admin).
  - **Permintaan bergabung** (dengan jumlah yang menunggu) — daftar pengaju (terlama di atas) dengan tanggal pengajuan, tombol **Setujui** dan **Tolak**. Nama menjadi tautan ke profil hanya bila profil itu boleh dibuka.
  - **Admin** (dengan jumlah admin) — daftar admin dengan tombol **Cabut admin** (dengan konfirmasi; ia tetap menjadi anggota), dan pencarian nama anggota aktif untuk **Jadikan admin** (menampilkan "Mencari…" selama pencarian dan pesan bila pencarian gagal).
- Admin situs tetap dapat menyunting dan menghapus semua berita & acara lewat admin panel; menyimpan form admin panel tidak mengubah asal kaitan yang sudah ada.

### 4.5 Lowongan Kerja (`/jobs`, `/jobs/{slug}`)

- Field: posisi, slug, nama perusahaan, logo (1:1), lokasi, tipe kerja (`full_time`, `part_time`, `contract`, `internship`, `freelance`), sistem kerja (`onsite`, `remote`, `hybrid`), gaji minimum & maksimum (opsional, rupiah per bulan), deskripsi & kualifikasi rich text, tautan dan/atau email lamaran (minimal salah satu), batas waktu (opsional), status `draft`/`published`/`closed`.
- Lowongan **dibuka sampai akhir hari batas waktu**, lalu ditutup otomatis setiap hari pukul 00:05.
- Daftar: hanya lowongan yang masih dibuka; filter tipe kerja, sistem kerja, lokasi (pilihan dari lokasi lowongan yang ada); pencarian posisi atau perusahaan. Filter di kolom kiri (desktop) atau `Drawer` (ponsel).
- Kartu: logo, posisi, perusahaan, lokasi, tipe & sistem kerja, gaji, batas waktu.
- Detail: logo, posisi, perusahaan, deskripsi, kartu info (lokasi, tipe, gaji, batas waktu, tanggal diumumkan) dan tombol **Lamar sekarang** / email lamaran. Lowongan yang sudah ditutup tetap bisa dibuka dengan keterangan "Lowongan ini sudah ditutup" tanpa tombol lamar. Draf → 404.

### 4.6 Tentang (`/about`)

Halaman statis: pengenalan IKAPNL, empat poin (jejaring alumni, verifikasi sesama alumni, acara & komunitas, kabar & lowongan), dan tombol bergabung. Ditautkan dari menu utama (navbar, menu ponsel, footer).

---

## 5. Akun & Profil

### 5.1 Registrasi & login

- Registrasi dengan nama, email, dan password, lalu verifikasi email.
- Setelah login, registrasi, atau verifikasi email, pengguna diarahkan ke **Profil Saya** (`/profile`). Tidak ada halaman dashboard pengguna.
- Lupa password lewat email reset.
- Halaman autentikasi (login, registrasi, lupa/reset password, verifikasi email, konfirmasi password) tanpa navbar: satu kartu di tengah latar `surface` berisi logo (menautkan ke beranda) dipisah garis tipis, garis aksen kuning, judul, deskripsi, lalu form; teks hak cipta di bawah kartu.

### 5.2 Navigasi saat login

- Menu utama: Berita, Acara, Komunitas, Lowongan, Alumni, Tentang. Menu Alumni membuka direktori untuk alumni terverifikasi dan halaman ajakan untuk lainnya.
- Menu akun (dropdown avatar di desktop, `Drawer` di ponsel): Profil Saya, Permintaan Rekomendasi (untuk alumni terverifikasi atau siapa pun yang punya permintaan menunggu), Pengaturan, Admin Panel (admin), Keluar.
- **Bulatan merah** (`destructive`, 10px, cincin putih, tanpa angka) muncul di avatar navbar, menu "Permintaan Rekomendasi", dan tombol ☰ bila pengguna memiliki permintaan rekomendasi yang menunggu dan belum kedaluwarsa. Hilang otomatis setelah semuanya direspons atau kedaluwarsa. Teks untuk pembaca layar: "Ada permintaan rekomendasi yang menunggu tanggapan Anda". Tidak realtime — diperbarui saat berpindah halaman.

### 5.3 Profil Saya (`/profile`)

Halaman utama pengguna. Kolom utama (urutan juga dipakai di ponsel):

1. **Header** — sampul (4:1), foto, nama, badge Alumni Terverifikasi, headline, domisili, prodi & angkatan, tombol **Edit profil**.
2. **Kartu status verifikasi** (lihat 6.3).
3. **Permintaan Rekomendasi** — maks. 3 permintaan yang menunggu dengan tombol Rekomendasikan / Lewati dan tautan "Lihat semua"; hanya tampil bila ada.
4. **Kelengkapan profil** (di ponsel di sini; di desktop pindah ke kolom samping).
5. **Bagian profil**: Tentang, Pendidikan di PNL, Pengalaman Kerja, Pendidikan Lain, Keahlian, Kontak & Tautan. Setiap bagian diedit lewat modal; bagian kosong menampilkan ajakan untuk mengisinya.

Kolom samping (di ponsel di bawah kolom utama): Kelengkapan profil, Privasi (ringkasan email/No. HP/direktori + tautan "Atur privasi"), **Lihat sebagai alumni lain**, Acara Terdekat (3), Lowongan Terbaru (3).

| Bagian | Isi | Aturan |
|---|---|---|
| Header | Nama, headline, kota & provinsi domisili, jenis kelamin, tanggal lahir, foto profil, sampul | Headline maks. 150. Foto (1:1) maks. 2 MB; sampul (4:1) maks. 4 MB; keduanya di-crop saat dipilih (lihat 9). Jenis kelamin & tanggal lahir hanya terlihat pemilik & admin |
| Tentang | Teks biasa | Maks. 2.000 karakter |
| Pendidikan di PNL | Jurusan, program studi (beserta jenjang), tahun masuk, tahun lulus, NIM | Wajib sebelum mengajukan verifikasi. Prodi harus milik jurusan yang dipilih. Tahun lulus ≥ tahun masuk dan ≤ tahun berjalan. NIM opsional, tidak harus unik. **Tidak bisa diubah selama pengajuan verifikasi berjalan** |
| Pengalaman Kerja | Posisi, perusahaan, tipe pekerjaan (termasuk wiraswasta), lokasi, bulan & tahun mulai/selesai, "masih bekerja di sini", deskripsi | Tanggal selesai wajib kecuali masih bekerja. Urutan: yang masih berjalan, lalu terbaru |
| Pendidikan Lain | Institusi, jenjang, bidang studi, tahun mulai & selesai | Tahun selesai ≥ tahun mulai |
| Keahlian | Daftar tag | Maks. 20; duplikat (tanpa membedakan huruf besar/kecil) dibuang |
| Kontak & Tautan | No. HP/WhatsApp, LinkedIn, website, Instagram, Facebook, X, TikTok, YouTube, GitHub | Email diambil dari akun; visibilitas email & No. HP diatur di Privasi |

- **Kelengkapan profil**: 7 item berbobot sama — foto, headline, kota, tentang, pendidikan di PNL, pengalaman kerja, keahlian.
- **Lihat sebagai alumni lain** (`/profile?view_as=alumni`): menampilkan profil persis seperti dilihat alumni lain, tanpa tombol edit, dengan banner pratinjau dan tombol kembali.

### 5.4 Profil alumni lain (`/alumni/{username}`)

- Tata letak seperti bagian profil di Profil Saya, tanpa tombol edit, kartu status, kelengkapan, dan privasi. Bagian kosong tidak ditampilkan.
- Header menampilkan tombol **WhatsApp** dan **Email** bila diizinkan pemilik.
- Kolom samping: "Alumni seangkatan & seprodi" (maks. 4 alumni terverifikasi lain dengan prodi & tahun masuk yang sama, yang tampil di direktori). Tanpa data ini halaman menjadi satu kolom.
- Pemilik yang membuka profilnya sendiri melihat tombol menuju Profil Saya.
- Halaman tidak diindeks mesin pencari.

**Siapa yang bisa membuka profil:**

| Profil milik | Dapat dilihat oleh |
|---|---|
| Alumni terverifikasi | Pemilik, alumni terverifikasi lain, admin |
| Pengguna belum terverifikasi | Pemilik, admin, dan alumni yang sedang dimintai rekomendasi olehnya (selama permintaan masih menunggu) |

Selain itu halaman dijawab **404** agar keberadaan akun tidak bocor. Tamu diarahkan ke login.

**Data yang terlihat:**

| Data | Pemilik & admin | Alumni lain | Perekomendasi aktif |
|---|---|---|---|
| Nama, foto, sampul, headline, domisili, tentang, pendidikan di PNL, pengalaman kerja, pendidikan lain, keahlian, LinkedIn, website, media sosial | ✅ | ✅ | ✅ |
| Email, No. HP | ✅ | ✅ bila diizinkan | ✅ bila diizinkan |
| NIM | ✅ | ❌ | ✅ |
| Tanggal lahir, jenis kelamin, status alumni, pengaturan privasi | ✅ | ❌ | ❌ |

Data yang tidak boleh dilihat tidak pernah dikirim ke browser.

### 5.5 Pengaturan (`/settings/*`)

`SideNav` (Akun, Password, Privasi) di kiri; di ponsel menjadi tab horizontal.

- **Akun**: nama, username (3–30 karakter, huruf kecil/angka dengan pemisah `-` atau `_`, unik; ditampilkan bersama pratinjau alamat profil), email. Mengganti email mengharuskan verifikasi ulang. Username dibuat otomatis dari nama saat registrasi (`budi-santoso`, `budi-santoso-2`, …).
- **Password**: password saat ini, password baru, konfirmasi.
- **Privasi**: `Switch` tampilkan email, tampilkan No. HP, tampil di direktori alumni — masing-masing dengan penjelasan siapa yang bisa melihat. Bawaan: email & No. HP disembunyikan, tampil di direktori.

---

## 6. Verifikasi Alumni

### 6.1 Syarat

- Email sudah diverifikasi.
- Pendidikan di PNL lengkap (jurusan, prodi, tahun masuk, tahun lulus). NIM opsional.
- Status alumni `unverified` atau `rejected`. Satu pengguna hanya punya satu pengajuan berjalan.

### 6.2 Alur pemohon

1. Di Profil Saya, klik **Ajukan Verifikasi** → modal **Minta Rekomendasi Alumni**.
2. Pemohon **mengetik email** alumni yang dikenalnya (tidak memilih dari daftar). Email dipisah dengan Enter, koma, atau spasi; menempel banyak email sekaligus juga bisa.
3. Setiap email diperiksa ke server:
   - **Valid** → menjadi chip berisi foto + nama. Saat chip di-hover/diketuk muncul kartu pratinjau: foto, nama, email, jurusan, prodi, angkatan — tidak ada data lain, apa pun pengaturan privasinya.
   - "Email ini belum terdaftar sebagai alumni terverifikasi IKAPNL." (juga untuk akun yang belum terverifikasi atau email tak terdaftar)
   - "Anda tidak dapat memasukkan email sendiri."
   - "Email sudah dimasukkan."
4. Penghitung "N email valid · minimal X, maksimal 5". Tombol **Kirim Permintaan** aktif bila jumlah email valid N–5, dengan **N = max(3, ambang batas)**.
5. Modal mengingatkan: "Beri tahu mereka agar login ke website IKAPNL untuk memberikan rekomendasi." Tidak ada email/notifikasi ke perekomendasi.
6. Setelah dikirim: status `pending`, setiap permintaan berlaku **14 hari**, dan kartu berubah menjadi status menunggu.
7. Bila rekomendasi mencapai ambang batas, pemohon otomatis menjadi **Alumni Terverifikasi**.

### 6.3 Kartu status verifikasi (Profil Saya)

| Kondisi | Tampilan | Aksi |
|---|---|---|
| Pendidikan di PNL belum lengkap | Kartu `surface` dengan ikon toga | **Lengkapi Data** → membuka modal Pendidikan di PNL |
| Siap mengajukan | Kartu putih, garis kiri kuning tebal | **Ajukan Verifikasi** (kuning) |
| Menunggu | Progres "x dari N rekomendasi diterima", daftar perekomendasi (foto, nama, email, status, berlaku sampai) | **Ganti** di samping yang "Tidak dapat merekomendasikan" dan **Tambah perekomendasi** — hanya selama perekomendasi aktif kurang dari ambang batas |
| Baru terverifikasi (≤ 30 hari) | Kartu kuning "Selamat! Anda kini Alumni Terverifikasi." | **Jelajahi Direktori Alumni** (hitam); bisa ditutup (tersimpan di browser) |
| Ditolak admin | Peringatan + kartu siap mengajukan | **Ajukan Ulang** |
| Dicabut | Peringatan | **Hubungi Admin** (email kontak website) |
| Terverifikasi lama | Tidak ada kartu | — |

Status perekomendasi yang dilihat pemohon hanya tiga: **Sudah merekomendasikan**, **Belum merespons**, **Tidak dapat merekomendasikan**. "Lewati", kedaluwarsa, dan dibatalkan selalu tampil sama sebagai "Tidak dapat merekomendasikan".

**Mengganti/menambah perekomendasi**: lewat modal yang sama; perekomendasi aktif (menunggu + sudah merekomendasikan) maksimal 5, total permintaan dalam satu pengajuan maksimal 10, dan alumni yang sudah pernah dimintai pada pengajuan yang sama tidak bisa dimintai lagi.

### 6.4 Alur perekomendasi (`/recommendations`)

- Tab **Menunggu** (dengan jumlah) dan **Riwayat**.
- Kartu pemohon: foto, nama, headline, prodi & jenjang, jurusan, tahun masuk–lulus, NIM (bila diisi), "Kedaluwarsa dalam N hari", tautan "Lihat profil".
- Hanya dua tombol — **tidak ada tombol tolak**. Keduanya meminta konfirmasi:

| Tombol | Teks konfirmasi | Efek |
|---|---|---|
| **Rekomendasikan** (kuning) | "Saya mengenal [Nama] dan menyatakan bahwa ia adalah alumni Politeknik Negeri Lhokseumawe." | Dihitung sebagai 1 rekomendasi |
| **Lewati** | "Saya tidak cukup mengenal [Nama]. Permintaan ini akan dilewati tanpa pemberitahuan penolakan." | Tidak dihitung |

- Hanya perekomendasi yang dituju, masih alumni terverifikasi, dan permintaannya masih menunggu serta belum kedaluwarsa yang bisa merespons. Keputusan tidak bisa diubah.
- Riwayat menampilkan keputusan yang sudah diberikan (Direkomendasikan, Dilewati, Kedaluwarsa, Dibatalkan).

### 6.5 Penentuan status

```
unverified ──ajukan──► pending ──(rekomendasi ≥ ambang batas / admin verifikasi)──► verified
                          │                                                          │
                          │ admin menolak                               admin mencabut │
                          ▼                                                          ▼
                       rejected ──ajukan ulang──► pending                         revoked
```

- **Ambang batas** = jumlah rekomendasi yang dibutuhkan, diatur admin (1–5, bawaan 3).
- Pengajuan tidak pernah gagal otomatis; bila belum cukup, tetap `pending` dan pemohon mengganti perekomendasi.
- Saat terverifikasi (otomatis atau oleh admin), permintaan lain yang masih menunggu dibatalkan.
- Saat ambang batas diubah, semua pengajuan `pending` dievaluasi ulang: bila diturunkan dan rekomendasi sudah cukup, pemohon langsung terverifikasi.
- Pengajuan ulang setelah ditolak dimulai dari nol; rekomendasi dari pengajuan sebelumnya tidak terbawa.
- Bila status alumni seorang perekomendasi dicabut, permintaan yang menunggu jawabannya dibatalkan (pemohon melihat "Tidak dapat merekomendasikan" dan bisa mengganti). Rekomendasi yang sudah ia berikan tetap tercatat.

Status permintaan rekomendasi: `pending` → `approved` (Rekomendasikan) | `skipped` (Lewati) | `expired` (14 hari tanpa respons) | `cancelled` (pengajuan selesai sebelum direspons, atau perekomendasi dicabut).

### 6.6 Peran admin

- **Verifikasi manual** dari detail pengguna atau halaman Pengajuan, untuk status `unverified`, `pending`, atau `rejected` yang Pendidikan di PNL-nya lengkap. Dipakai untuk alumni pertama dan alumni yang tidak mengenal cukup banyak alumni lain.
- **Tolak** pengajuan `pending` dan **cabut** status alumni `verified`.
- Setiap aksi dikonfirmasi lewat dialog.
- Admin melihat riwayat rekomendasi tiap pengajuan dengan status sebenarnya (merekomendasikan, melewati, kedaluwarsa, dibatalkan) dan penanda bila NIM sama dengan NIM alumni lain.

### 6.7 Pencegahan penyalahgunaan

- Cek email hanya untuk pengguna yang memenuhi syarat, dibatasi **20 cek per jam** per pengguna.
- Pengiriman pengajuan dan penambahan perekomendasi dibatasi **5 kali per jam** per pengguna.
- Maksimal 10 permintaan per pengajuan.

---

## 7. Direktori Alumni (`/alumni`)

- **Tamu** melihat halaman ajakan (Daftar / Masuk). **Pengguna belum terverifikasi** melihat ajakan mengajukan verifikasi (atau keterangan bahwa pengajuannya sedang menunggu) dengan tombol ke Profil Saya.
- **Alumni terverifikasi** melihat direktori: hanya alumni `verified` yang tidak menonaktifkan "tampil di direktori".
- Filter: jurusan, program studi (termasuk prodi nonaktif), tahun masuk, tahun lulus, domisili. Pencarian: nama, perusahaan pengalaman kerja, atau keahlian.
- 12 per halaman, urut nama, dengan jumlah hasil.
- `AlumniCard`: strip sampul, foto, nama + badge, headline, prodi · angkatan, domisili → ke profil alumni. Tidak memuat NIM maupun kontak.
- Halaman direktori dan profil alumni tidak diindeks mesin pencari.

---

## 8. Admin Panel (`/admin`)

Hanya untuk admin & superadmin. Layout: sidebar (Dashboard; **Konten**: Berita, Kategori Berita, Acara, Komunitas, Kategori Komunitas, Lowongan; **Alumni**: Pengajuan (dengan badge jumlah yang menunggu), Pengguna; **Master**: Jurusan, Prodi; **Sistem**: Pengaturan, Kelola Admin*; "Ke situs"), header dengan breadcrumb & menu akun. `*` khusus superadmin.

### 8.1 Pola halaman

- **Index**: judul + tombol "Tambah …", tabel dengan pencarian, filter, paginasi, dan menu aksi per baris (Ubah, Lihat di situs, Hapus).
- **Form** (berita, acara, komunitas, lowongan): konten utama di kiri (judul, slug, editor rich text), kartu pengaturan di kanan (status, jadwal, kategori, komunitas, gambar). Gambar yang dipilih langsung dibuka di dialog crop sesuai rasionya (lihat 9). Tombol Simpan di header (dan di bawah form di ponsel).
- Data master (kategori, jurusan, prodi) diubah lewat dialog di halaman index.
- Hapus selalu lewat dialog konfirmasi. Hasil aksi tampil sebagai toast.

### 8.2 Halaman

| Halaman | Isi |
|---|---|
| Dashboard | Kartu: alumni terverifikasi, pengajuan menunggu, pengguna terdaftar (+ jumlah admin), berita (+ yang terbit), acara akan datang, lowongan dibuka. Dua grafik batang: pendaftaran akun per bulan dan verifikasi alumni per bulan (6 bulan terakhir; nilai bulan terakhir ditampilkan, tooltip saat hover/ketuk) |
| Berita | Filter status & kategori; status Terbit/Draf/Terjadwal |
| Kategori Berita | Nama & slug; menghapus kategori membuat beritanya tanpa kategori |
| Acara | Filter waktu (akan datang/sudah lewat) & status |
| Komunitas | Foto, nama, kategori, jumlah berita; filter kategori. Form: dropdown kategori wajib. Halaman tambah/ubah dibagi menjadi tab (saat mengubah, tab tersimpan di URL `?tab=contact` / `?tab=members`): **Profil** (nama, tagline, slug, kategori, deskripsi, foto & sampul), **Kontak & media sosial**, dan, saat mengubah, **Anggota**. Tombol Simpan menyimpan Profil dan Kontak sekaligus dan tidak tampil di tab Anggota; tab yang berisi isian bermasalah diberi titik merah, dan setelah gagal simpan halaman pindah ke tab yang bermasalah. Tab **Anggota** (dengan jumlah anggota aktif) berisi anggota aktif (admin di atas, maks. 200 dengan keterangan "Menampilkan 200 dari N anggota" bila lebih, pencarian nama) dengan tombol **Jadikan admin** / **Cabut admin** |
| Kategori Komunitas | Nama & slug, jumlah komunitas; menghapus kategori membuat komunitasnya tanpa kategori |
| Lowongan | Filter status (Draf/Terbit/Ditutup); penanda "Kedaluwarsa" bila lewat batas waktu |
| Pengajuan | Pengajuan `pending` (terlama di atas): pemohon, prodi & angkatan, progres rekomendasi, tanggal pengajuan. Klik baris → panel detail: data Pendidikan di PNL, NIM + penanda NIM duplikat, perekomendasi beserta statusnya, tombol Verifikasi / Tolak |
| Pengguna | Pencarian nama/email/username, filter status alumni (belum terverifikasi juga mencakup yang belum mengisi Pendidikan di PNL). Detail: profil lengkap, Pendidikan di PNL, perekomendasi pengajuan saat ini, pengalaman kerja, tombol Verifikasi / Tolak / Cabut sesuai status |
| Jurusan / Prodi | Prodi punya jenjang (D3, D4/Sarjana Terapan, Magister Terapan) dan status aktif; prodi nonaktif tetap ada untuk alumni lama. Jurusan yang masih punya prodi tidak bisa dihapus |
| Pengaturan | Jumlah rekomendasi yang dibutuhkan (1–5) |
| Kelola Admin* | Daftar admin, tambah lewat email, cabut |

### 8.3 Editor rich text

Dipakai untuk konten berita, deskripsi acara, dan deskripsi lowongan, baik di admin panel maupun di form admin komunitas (tampilan situs). Toolbar: judul H2–H4, tebal, miring, garis bawah, coret, daftar berbutir & bernomor, kutipan, garis pemisah, tautan (dengan opsi buka di tab baru), gambar (pilih file, crop dengan pilihan rasio **Asli** / 16:9 / 4:3 / 1:1, teks alternatif, unggah maks. 4 MB), undo/redo. Di ponsel hanya tombol utama yang tampil, sisanya di menu "⋯". HTML dibersihkan di server: hanya elemen format tersebut yang disimpan, tautan hanya `http`, `https`, dan `mailto`. Gambar di konten menyimpan lebar & tingginya dan dimuat lazy.

---

## 9. Data

```
users *──* roles                         (role_user)
users 1──1 profiles
users 1──* work_experiences
users 1──* educations
users 1──1 alumni_profiles ──* recommendation_requests *──1 users (perekomendasi)
alumni_profiles *──1 majors, *──1 study_programs;  majors 1──* study_programs
news *──1 news_categories
news, events *──* communities            (community_posts)
communities *──1 community_categories
communities *──* users                   (community_members)
communities 1──* community_positions ──* community_members   (community_position_holders)
community_positions *──1 community_positions                 (atasan)
settings
```

| Tabel | Kolom utama |
|---|---|
| `users` | name, username (unik, maks. 30), email (unik), email_verified_at, password, must_change_password |
| `roles` / `role_user` | name (`admin`, `superadmin`), label / user_id, role_id, assigned_by, created_at |
| `profiles` | user_id (unik), photo_path, cover_path, headline (150), about, city, province, gender, birth_date, phone, linkedin_url, website_url, social_links (json), skills (json), show_email (bawaan false), show_phone (false), show_in_directory (true) |
| `work_experiences` | user_id, title, company, employment_type, location, start_date, end_date, is_current, description |
| `educations` | user_id, institution, degree, field_of_study, start_year, end_year |
| `majors` / `study_programs` | name, code / major_id, name, level (`d3`, `d4`, `applied_master`), is_active |
| `alumni_profiles` | user_id (unik), nim (opsional, tidak unik), major_id, study_program_id, entry_year, graduation_year, status (`unverified`, `pending`, `verified`, `rejected`, `revoked`), submitted_at, verified_at, verified_via (`recommendation`, `admin`) |
| `recommendation_requests` | alumni_profile_id, recommender_id, recommender_email, status, responded_at, expires_at; unik per (pengajuan, perekomendasi) |
| `settings` | key (`alumni.required_recommendations`), value, updated_by |
| `news_categories` | name, slug |
| `news` | title, slug, excerpt (300), content, cover_path, news_category_id, author_id, status, published_at, soft delete |
| `community_categories` | name, slug |
| `communities` | name, tagline (120, opsional), slug, community_category_id, profile_photo_path, cover_path, summary (deskripsi, teks maks. 2.000), contact_email, contact_phone, social_links, join_mode (`open` bawaan, `approval`), created_by, soft delete |
| `community_members` | community_id, user_id, role (`member`, `admin`), status (`pending`, `active`), created_at; unik per (komunitas, pengguna) |
| `community_positions` | community_id, parent_id (atasan, opsional), name (100), sort_order (urutan di antara struktural dengan atasan yang sama) |
| `community_position_holders` | community_position_id, community_member_id, created_at; unik per (struktural, anggota) |
| `community_posts` | community_id, post_type (`news`, `event`), post_id, origin (`community`: dibuat di komunitas itu; `site`: dikaitkan dari situs, bawaan); unik per (komunitas, jenis, postingan) |
| `events` | title, slug, description, cover_path, starts_at, ends_at, location_type, location_name, location_address, online_url, registration_url, status, created_by, soft delete |
| `job_vacancies` | title, slug, company_name, company_logo_path, location, employment_type, work_arrangement, salary_min, salary_max, description, apply_url, apply_email, deadline, status, created_by, soft delete |

- Kaitan berita/acara ↔ komunitas memakai `community_posts` (polimorfik), sehingga satu berita/acara bisa terkait banyak komunitas dan ke depan bisa menampung jenis postingan lain. Kaitan dihapus saat berita/acara dihapus permanen; saat hanya disembunyikan (soft delete), kaitan dibiarkan.
- **Slug** dibuat otomatis dari judul/nama, unik (`judul`, `judul-2`, …), tidak berubah saat judul diganti, dan bisa diubah admin.
- **Gambar**: setiap input gambar membuka dialog crop (geser & perbesar) dengan rasio sesuai jenisnya. Hasil crop diperkecil di browser ke ukuran simpan dan diubah ke WebP (JPEG bila browser tidak mendukung WebP) sebelum diunggah. Server tetap memotong ke rasio dari tengah, hanya memperkecil (tidak pernah memperbesar), menyimpan sebagai WebP kualitas 82 tanpa metadata (EXIF), dengan nama file acak. Unggahan hanya JPG/PNG/WebP.

| Gambar | Rasio | Ukuran simpan maks. | Batas unggah |
|---|---|---|---|
| Foto profil | 1:1 (bulat) | 400×400 | 2 MB |
| Sampul profil | 4:1 | 1584×396 | 4 MB |
| Sampul berita | 16:9 | 1600×900 | 4 MB |
| Sampul acara | 16:9 | 1600×900 | 4 MB |
| Foto komunitas | 1:1 | 600×600 | 2 MB |
| Sampul komunitas | 3:1 | 1500×500 | 4 MB |
| Logo perusahaan | 1:1 | 400×400 | 2 MB |
| Gambar editor | dipilih saat crop (Asli/16:9/4:3/1:1) | lebar 1600 | 4 MB |

- **Tampilan gambar**: gambar sampul memiliki atribut lebar & tinggi sesuai rasionya sehingga ruangnya sudah disiapkan sebelum gambar dimuat; gambar di kartu, avatar, dan konten rich text dimuat lazy dan didekode asinkron; sampul utama di halaman detail (berita, acara, komunitas, profil) dimuat dengan prioritas tinggi.

---

## 10. Halaman & Route

| URL | Halaman | Akses |
|---|---|---|
| `/` · `/about` | Beranda · Tentang | Publik |
| `/news` · `/news/{slug}` | Berita | Publik |
| `/events` · `/events/{slug}` | Acara | Publik |
| `/communities` · `/communities/{slug}` | Komunitas | Publik (kelola struktur dan tab Pengaturan hanya admin komunitas) |
| `/communities/{slug}/news/create` · `/news/{news}/edit` · `/events/create` · `/events/{event}/edit` | Form berita/acara komunitas | Admin komunitas |
| `/jobs` · `/jobs/{slug}` | Lowongan | Publik |
| `/login` · `/register` · `/forgot-password` | Autentikasi | Tamu |
| `/alumni` | Direktori alumni / halaman ajakan | Publik (isi hanya untuk alumni terverifikasi) |
| `/alumni/{username}` | Profil alumni | Login + email terverifikasi; lihat 5.4 |
| `/profile` | Profil Saya | Login + email terverifikasi |
| `/recommendations` | Permintaan Rekomendasi | Login + email terverifikasi |
| `/settings/account` · `/settings/password` · `/settings/privacy` | Pengaturan | Login |
| `/admin/*` | Admin panel | Admin |
| `/admin/admins` | Kelola admin | Superadmin |

Endpoint aksi:

| Method & URL | Fungsi |
|---|---|
| `PUT /profile/{section}` | Simpan bagian profil (`header`, `about`, `pnl-education`, `skills`, `contact`) |
| `POST /profile/experiences` · `PUT/DELETE /profile/experiences/{id}` | Pengalaman kerja |
| `POST /profile/educations` · `PUT/DELETE /profile/educations/{id}` | Pendidikan lain |
| `POST /alumni-verification/check-email` | Cek satu email perekomendasi |
| `POST /alumni-verification` | Kirim pengajuan |
| `POST /alumni-verification/recommenders` | Tambah/ganti perekomendasi |
| `POST /recommendations/{id}/approve` · `/skip` | Respons perekomendasi |
| `POST /admin/users/{user}/verify` · `/reject` · `/revoke` | Aksi verifikasi admin |
| `POST /admin/uploads/images` | Unggah gambar dari editor |
| `POST /communities/{slug}/join` · `DELETE /communities/{slug}/membership` | Gabung / ajukan · keluar / batalkan permintaan |
| `DELETE /communities/{slug}/members/{member}` | Keluarkan anggota (admin komunitas) |
| `POST /communities/{slug}/members/{member}/approve` · `DELETE …/reject` | Setujui / tolak permintaan bergabung |
| `GET /communities/{slug}/members/search?q=` | Cari anggota aktif non-admin |
| `POST /communities/{slug}/admins` · `DELETE /communities/{slug}/admins/{member}` | Jadikan / cabut admin komunitas |
| `POST /communities/{slug}/positions` · `PUT/DELETE /communities/{slug}/positions/{position}` | Tambah · ubah (nama, atasan) · hapus struktural |
| `POST /communities/{slug}/positions/{position}/move` | Naikkan / turunkan struktural (`direction`: `up`, `down`) |
| `POST /communities/{slug}/positions/{position}/holders` · `DELETE …/holders/{holder}` | Tambah · lepas pengurus |
| `GET /communities/{slug}/positions/member-search?q=` | Cari anggota aktif (termasuk admin) untuk pengurus |
| `PUT /communities/{slug}/settings/profile` · `/settings/join-mode` | Simpan profil · cara bergabung |
| `POST /communities/{slug}/uploads/images` | Unggah gambar dari editor (admin komunitas) |
| `POST/PUT/DELETE /communities/{slug}/news[/{news}]` · `DELETE …/news/{news}/link` | Berita komunitas · lepas kaitan (sama untuk `events`) |
| `PUT /admin/communities/{community}/members/{member}` | Ubah peran anggota (admin situs) |
| `GET /api/study-programs?major_id=` | Prodi aktif per jurusan |

---

## 11. Keamanan & Privasi

- HTML rich text dibersihkan di server sebelum disimpan.
- Unggahan gambar hanya JPG/PNG/WebP dengan batas ukuran (lihat 9).
- Data profil disaring di server sesuai hak akses pengunjung (lihat 5.4); data privat tidak pernah dikirim lalu disembunyikan di browser. Daftar anggota dan struktur pengurus komunitas hanya mengirim nama, username, dan foto.
- Pratinjau cek email perekomendasi hanya berisi foto, nama, email, jurusan, prodi, dan angkatan.
- Pemohon tidak pernah tahu apakah perekomendasi memilih "Lewati" atau sekadar kedaluwarsa.
- Direktori & profil alumni tidak diindeks mesin pencari.
- Pembatasan percobaan: login 5 kali per menit, ganti password 6 kali per menit, cek email & pengajuan verifikasi (lihat 6.7). Perlindungan CSRF bawaan.

---

## 12. Proses Terjadwal

| Jadwal | Proses |
|---|---|
| Setiap jam | Permintaan rekomendasi yang lewat 14 hari ditandai kedaluwarsa |
| Setiap hari 00:05 | Lowongan terbit yang lewat batas waktu ditutup |
| Saat ambang batas diubah | Evaluasi ulang pengajuan `pending` (lewat antrean) |
