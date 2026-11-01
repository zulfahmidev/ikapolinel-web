# Design Dokumen — Website IKAPNL

**Ikatan Alumni Politeknik Negeri Lhokseumawe**

| | |
|---|---|
| Status | Draft v0.15 |
| Tanggal | 1 November 2026 |
| Stack | Laravel (versi mayor stabil terbaru, min. 12) · Inertia.js · React (TypeScript) · MySQL 8 · Tailwind CSS |

---

## 1. Tujuan

Membangun website resmi IKAPNL sebagai pusat informasi dan jejaring alumni Politeknik Negeri Lhokseumawe (PNL), dengan fitur:

1. **Berita** — informasi seputar alumni & kampus.
2. **Acara** — agenda kegiatan alumni.
3. **Komunitas** — profil komunitas alumni beserta berita yang terkait.
4. **Lowongan Kerja** — informasi lowongan untuk alumni.
5. **Profil Pengguna** — seperti LinkedIn: setiap pengguna terdaftar bisa melengkapi profilnya (domisili, pengalaman kerja, pendidikan, keahlian, dll).
6. **Direktori Alumni** — daftar alumni terverifikasi, hanya dapat diakses oleh sesama alumni terverifikasi.
7. **Verifikasi Alumni** — status alumni didapat lewat rekomendasi dari alumni lain.
8. **Audit Trail** — catatan sederhana siapa melakukan apa dan kapan, untuk aksi-aksi penting.

### Di luar cakupan (fase ini)

- Pendaftaran/RSVP acara di dalam website (cukup tautan pendaftaran eksternal).
- Komunitas yang dikelola anggota (forum, keanggotaan, admin komunitas).
- Pengguna/alumni membuat berita, acara, komunitas, atau lowongan sendiri — **semua konten hanya oleh admin**.
- Fitur sosial ala LinkedIn selain profil: koneksi/follow, feed, postingan, endorsement, chat.
- Impor data alumni oleh admin.
- Undangan registrasi ke alumni yang belum punya akun (alumni pertama diverifikasi manual oleh admin).
- Mode gelap (dark mode) — tidak akan ada, lihat 3.6.
- Fitur notifikasi (lonceng/notifikasi di website maupun email pemberitahuan). Satu-satunya penanda adalah bulatan merah untuk permintaan rekomendasi yang menunggu (lihat 3.5). Email yang tetap ada hanya email bawaan autentikasi (verifikasi email & reset password).
- Website berbahasa Inggris (UI fase ini hanya Bahasa Indonesia, tetapi kode disiapkan untuk multi-bahasa — lihat bagian 3.1).
- Fitur pembayaran (iuran, donasi), aplikasi mobile.
- Autentikasi dua langkah (2FA), login dengan passkey, dan hapus akun mandiri oleh pengguna (fitur bawaan starter kit ini dihapus).

---

## 2. Peran Pengguna

| Peran | Cara mendapatkan | Kemampuan |
|---|---|---|
| **Tamu** | Tidak login | Melihat berita, acara, komunitas, lowongan. |
| **Pengguna** | Registrasi + verifikasi email | Semua kemampuan tamu, melengkapi profil, mengajukan verifikasi alumni. |
| **Alumni (terverifikasi)** | Verifikasi alumni berhasil | Mengakses direktori & profil alumni lain, tampil di direktori, memberi rekomendasi untuk pemohon alumni. |
| **Admin** | Pengguna terdaftar yang emailnya ditambahkan sebagai admin oleh superadmin | Akses admin panel: kelola seluruh konten, master data, pengaturan, dan verifikasi alumni secara manual. |
| **Superadmin** | Dibuat lewat seeder | Semua kemampuan admin + mengelola daftar admin (menambah & mencabut). |

Implementasi:
- Tabel `users` **tidak memiliki kolom role**. Role disimpan di tabel terpisah `roles` dengan relasi many-to-many lewat pivot `role_user` (lihat 5.2).
- Tabel `roles` hanya berisi role khusus: `admin` dan `superadmin`. **Pengguna biasa tidak memiliki baris di `role_user`** — setiap akun terdaftar otomatis dianggap pengguna.
- Model `User` menyediakan helper `hasRole(string ...$roles)`, `isAdmin()` (punya role `admin` **atau** `superadmin`), dan `isSuperAdmin()`. Nama role dirujuk lewat PHP enum `RoleName` (`Admin`, `SuperAdmin`), bukan string mentah.
- Relasi `roles` di-eager load untuk user yang login dan dibagikan ke frontend lewat shared props Inertia (`auth.user.roles`), dipakai untuk menampilkan menu admin panel. Hak akses tetap dicek di backend.
- Desain many-to-many ini memudahkan penambahan role baru di masa depan (mis. pengelola komunitas) tanpa mengubah tabel `users`.
- Status alumni **tidak** disimpan sebagai role, melainkan diturunkan dari `alumni_profiles.status = 'verified'`. Admin **tidak perlu** terverifikasi sebagai alumni, tetapi boleh saja sekaligus menjadi alumni.
- Otorisasi memakai Laravel **Policies** + middleware `admin` (role `admin` atau `superadmin`), `superadmin`, dan `verified.alumni`. Belum perlu paket permission (mis. spatie/laravel-permission) di fase ini.

### 2.1 Pengelolaan Admin

1. **Superadmin** dibuat oleh `SuperAdminSeeder`. Email & password awal diambil dari `.env` (`SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD`), bukan di-hardcode, dan password wajib diganti setelah login pertama.
2. Calon admin **registrasi seperti pengguna biasa** dan memverifikasi emailnya. Tidak perlu verifikasi alumni.
3. Superadmin membuka halaman **Kelola Admin** (`/admin/admins`) lalu memasukkan email akun tersebut.
   - Jika email belum terdaftar → tampil pesan "Akun dengan email ini belum terdaftar. Minta yang bersangkutan untuk registrasi terlebih dahulu."
   - Jika email belum diverifikasi → ditolak dengan pesan serupa.
   - Jika akun sudah admin/superadmin → ditolak.
   - Jika valid → baris baru ditambahkan ke `role_user` (role `admin`, `assigned_by` = superadmin), Menu Admin Panel langsung muncul di navigasi akun tersebut pada kunjungan berikutnya (tidak ada email pemberitahuan).
4. Setelah ber-role admin, pengguna dapat mengakses `/admin`. Menu admin panel muncul di navigasi akunnya.
5. Superadmin dapat **mencabut** role admin → baris `admin` di `role_user` dihapus sehingga akun kembali menjadi pengguna biasa (profil & status alumni, jika ada, tidak terpengaruh).
6. Aturan pengaman:
   - Role `superadmin` tidak dapat diberikan, diubah, atau dihapus lewat UI, hanya lewat seeder/console command (`php artisan app:make-superadmin {email}`) untuk keadaan darurat.
   - Admin biasa tidak dapat mengubah role siapa pun.
   - Superadmin tidak perlu sekaligus memiliki role `admin`; `isAdmin()` sudah mencakup superadmin.
   - Setiap penambahan/pencabutan admin dicatat di audit trail (lihat 4.9).

---

## 3. Arsitektur & Stack

```
Browser ──► Laravel (routing, controller, policy, validasi)
              │  Inertia::render('Page', props)
              ▼
           React + TypeScript (pages & components, Tailwind)
              │
           MySQL 8   ·   Storage (public disk) untuk gambar   ·   Queue (database) untuk email
```

- **Versi Laravel**: memakai versi mayor stabil **terbaru** yang dipasang starter kit saat scaffold (minimal 12), agar masa dukungan keamanannya paling panjang. Laravel 12 sendiri hanya mendapat perbaikan keamanan sampai sekitar Februari 2027.
- **Starter**: Laravel React Starter Kit (Inertia + React + TypeScript + Tailwind + shadcn/ui), sudah termasuk auth, verifikasi email, dan reset password. Halaman & route `dashboard` bawaan starter kit **dihapus**; semua redirect setelah login/registrasi/verifikasi email diarahkan ke `profile.show`.
- **Satu aplikasi** untuk situs publik dan panel admin. Panel admin berada di prefix `/admin` dengan layout tersendiri.
- **Rich text editor**: TipTap di sisi React. HTML yang disimpan **wajib disanitasi di server** (mis. `mews/purifier`) untuk mencegah XSS.
- **Upload gambar**: `Storage::disk('public')`, dikompres/di-resize saat upload (mis. `intervention/image`). Struktur folder: `news/`, `events/`, `communities/`, `jobs/`, `avatars/`, `profile-covers/`.
- **Email**: hanya email bawaan autentikasi (verifikasi email & reset password), dikirim lewat queue. **Tidak ada fitur notifikasi** pada fase ini, baik di website maupun lewat email.
- **Slug**: dibuat otomatis dari judul, unik per tabel, bisa diedit admin.
- **SEO**: judul, meta description, dan Open Graph image per halaman detail publik (berita, acara, komunitas, lowongan) melalui komponen `<Head>` Inertia. Pertimbangkan Inertia SSR bila SEO menjadi prioritas.

### 3.1 Konvensi Bahasa

| Area | Bahasa |
|---|---|
| Kode: nama class, method, variabel, file, komponen React, komentar | **Inggris** |
| Database: nama tabel, kolom, nilai enum | **Inggris** |
| Routing: URL & nama route (mis. `/news`, `news.show`) | **Inggris** |
| Config, key pengaturan, key terjemahan, nama event/job | **Inggris** |
| Teks yang tampil ke pengguna: label, tombol, pesan validasi, email | **Bahasa Indonesia** (untuk saat ini) |
| Dokumentasi proyek (termasuk dokumen ini) | Bahasa Indonesia |

Implementasi agar mudah menambah Bahasa Inggris nanti:
- `APP_LOCALE=id`, `APP_FALLBACK_LOCALE=id`, `APP_FAKER_LOCALE=id_ID`.
- Teks backend (pesan validasi, flash message, email) memakai helper `__()` dengan file terjemahan di `lang/id/` (termasuk `lang/id/validation.php` untuk pesan validasi bawaan Laravel).
- Teks frontend memakai helper terjemahan (mis. paket `laravel-react-i18n`) yang membaca file `lang/id.json` yang sama, sehingga tidak ada teks Indonesia yang di-hardcode di komponen.
- Format tanggal, angka, dan mata uang memakai locale `id-ID` (mis. "1 November 2026", "Rp5.000.000").
- Konten yang ditulis admin (berita, acara, dll.) tetap satu bahasa; konten multi-bahasa di luar cakupan.

### 3.2 Warna & Tampilan

#### Palet yang tersedia

| Warna | Hex | Token |
|---|---|---|
| Kuning emas | `#F7C600` | `primary` |
| Emas tua | `#C99A00` | `primary-dark` |
| Hitam arang | `#1A1A1A` | `ink` |
| Abu-abu gelap | `#4A4A4A` | `body` |
| Abu-abu muda | `#F4F4F4` | `surface` |
| Putih | `#FFFFFF` | `background` |

Ditambah warna fungsional seminimal mungkin, karena palet di atas tidak memiliki warna status:

| Warna | Hex | Token | Dipakai hanya untuk |
|---|---|---|---|
| Abu-abu garis | `#E5E5E5` | `border` | Garis pemisah, border input & kartu |
| Merah | `#DC2626` | `destructive` | Pesan error, tombol/aksi hapus |
| Hijau | `#16A34A` | `success` | Pesan berhasil, tanda ✓ |

#### Prinsip

- **Kuning adalah aksen, bukan latar.** Komposisi kira-kira 60% putih/abu muda, 30% hitam arang (teks, navbar, footer), 10% kuning. Kuning dipakai hanya untuk hal yang ingin menarik mata: aksi utama, penanda aktif, dan identitas IKAPNL. Jika semuanya kuning, tidak ada yang menonjol.
- **Satu tombol kuning per area.** Dalam satu layar/section, hanya aksi terpenting yang memakai tombol kuning; aksi lain memakai tombol hitam atau outline.
- **Teks di atas kuning selalu hitam arang**, tidak pernah putih (kontras putih di atas kuning hanya ±1,6:1, tidak terbaca).
- **Emas tua bukan warna teks di latar terang** (kontras ±2,6:1). Di latar terang ia dipakai untuk hover, border, dan ikon; sebagai teks hanya di atas latar hitam arang.
- **Hitam arang untuk teks penting, abu gelap untuk teks pendukung.** Jangan memakai abu yang lebih terang dari `#4A4A4A` untuk teks.

#### Penerapan per elemen

| Elemen | Latar | Teks / ikon | Aksen & state |
|---|---|---|---|
| **Navbar** | Putih, border bawah `border`; saat di-scroll diberi bayangan tipis | Menu `ink` | Menu aktif: garis bawah kuning 2px. Hover: teks `ink` + garis bawah `primary-dark` |
| **Hero beranda** | Hitam arang (atau foto dengan overlay hitam 70%) | Judul putih, subjudul `#F4F4F4` | Kata kunci di judul berwarna kuning; tombol utama kuning |
| **Section halaman** | Bergantian putih dan `surface` agar ada ritme | Judul `ink`, paragraf `body` | Garis aksen kuning pendek (40×4px) di atas judul section |
| **Section ajakan (CTA)** | Kuning | Judul & teks `ink` | Tombol hitam arang dengan teks putih |
| **Footer** | Hitam arang | Teks `#F4F4F4`, judul kolom kuning | Tautan hover: kuning |
| **Tombol utama** | Kuning | `ink` | Hover: `primary-dark`. Disabled: `#F4F4F4` dengan teks `body` |
| **Tombol sekunder** | Hitam arang | Putih | Hover: `#4A4A4A` |
| **Tombol outline** | Transparan, border `ink` | `ink` | Hover: latar `surface` |
| **Tombol hapus** | `destructive` | Putih | Hanya untuk aksi berbahaya |
| **Tautan dalam konten** | — | `ink`, garis bawah kuning | Hover: garis bawah `primary-dark` |
| **Kartu** (berita, acara, lowongan, alumni) | Putih di atas section `surface`, atau sebaliknya | Judul `ink`, meta `body` | Border `border`; hover: border `primary-dark` + bayangan halus |
| **Label kategori / komunitas** | `surface` | `ink` | Tidak memakai kuning agar tidak bersaing dengan tombol |
| **Tanggal acara** (kotak tanggal di kartu) | Hitam arang | Tanggal kuning, bulan putih | — |
| **Badge Alumni Terverifikasi** | Kuning | Ikon centang & teks `ink` | Identitas khas, hanya dipakai untuk badge ini |
| **Input form** | Putih | `ink`, placeholder `body` | Border `border`; fokus: border `ink` + ring kuning 2px; error: border & pesan `destructive` |
| **Chip email perekomendasi** | `surface` | `ink` | Valid: ikon ✓ `success`; tidak valid: border `destructive` |
| **Status pengajuan** | `surface` | `ink` | Ikon status: menunggu `primary-dark`, terverifikasi `success` |
| **Fokus keyboard** | — | — | Outline 2px `ink` dengan offset 2px (ring kuning saja tidak terlihat di latar putih) |
| **Sampul profil default** | Gradien hitam arang → `#4A4A4A` dengan pola garis kuning tipis | — | Dipakai jika pengguna belum mengunggah sampul |
| **Foto profil default** | Kuning | Inisial nama `ink` | — |

#### Admin panel

Admin panel memakai palet yang sama dengan nuansa lebih tenang (detail komponen di 3.3):
- Sidebar hitam arang, menu putih, menu aktif dengan latar `#4A4A4A` dan garis kiri kuning.
- Area konten berlatar `surface`, kartu & tabel putih.
- Kuning hanya untuk tombol aksi utama per halaman (mis. "Tambah Berita", "Simpan").

#### Kontras (WCAG AA)

| Kombinasi | Rasio | |
|---|---|---|
| `ink` di atas `primary` | ±10,8:1 | ✅ |
| `ink` di atas `primary-dark` | ±6,7:1 | ✅ |
| `primary` di atas `ink` | ±10,8:1 | ✅ |
| `primary-dark` di atas `ink` | ±6,7:1 | ✅ |
| `body` di atas `background` / `surface` | ±8,9:1 / ±8,1:1 | ✅ |
| Putih di atas `primary` | ±1,6:1 | ❌ jangan dipakai |
| `primary-dark` di atas `background` sebagai teks | ±2,6:1 | ❌ jangan dipakai |

#### Implementasi (Tailwind v4 + shadcn/ui)

Token didefinisikan di `resources/css/app.css` dan dipetakan ke variabel shadcn:

```css
:root {
  --background: #ffffff;
  --foreground: #1a1a1a;          /* ink */
  --primary: #f7c600;
  --primary-foreground: #1a1a1a;
  --secondary: #1a1a1a;
  --secondary-foreground: #ffffff;
  --muted: #f4f4f4;               /* surface */
  --muted-foreground: #4a4a4a;    /* body */
  --accent: #f4f4f4;
  --accent-foreground: #1a1a1a;
  --card: #ffffff;
  --card-foreground: #1a1a1a;
  --border: #e5e5e5;
  --input: #e5e5e5;
  --ring: #f7c600;
  --destructive: #dc2626;

  /* sidebar admin panel (komponen shadcn Sidebar) */
  --sidebar: #1a1a1a;
  --sidebar-foreground: #f4f4f4;
  --sidebar-primary: #f7c600;
  --sidebar-primary-foreground: #1a1a1a;
  --sidebar-accent: #4a4a4a;
  --sidebar-accent-foreground: #ffffff;
  --sidebar-border: #2e2e2e;
  --sidebar-ring: #f7c600;
}

@theme inline {
  --color-primary-dark: #c99a00;
  --color-ink: #1a1a1a;
  --color-body: #4a4a4a;
  --color-surface: #f4f4f4;
  --color-success: #16a34a;
}
```

Komponen memakai nama token (`bg-primary`, `hover:bg-primary-dark`, `text-ink`, `text-body`, `bg-surface`), tidak pernah kode hex langsung.

### 3.3 Admin Panel dengan shadcn/ui

Seluruh halaman admin panel dibangun dengan komponen **shadcn/ui** (sudah tersedia di Laravel React Starter Kit), ditambah komponen turunan yang disusun dari komponen shadcn. Tidak memakai library admin/UI lain (mis. Filament, MUI, Ant Design), agar tampilan konsisten dan semua komponen ada di repo (`resources/js/components/ui`) sehingga bebas disesuaikan.

#### Kerangka layout (`AdminLayout`)

```
┌────────────┬──────────────────────────────────────────────────┐
│ IKAPNL     │ ☰  Breadcrumb: Admin / Berita / Edit     [Avatar▾]│
│            ├──────────────────────────────────────────────────┤
│ Dashboard  │  Judul halaman                    [+ Tambah Berita]│
│ KONTEN     │  ┌──────────────────────────────────────────────┐ │
│  Berita    │  │ 🔍 Cari...   [Status ▾] [Kategori ▾]          │ │
│  Kategori  │  │ ──────────────────────────────────────────── │ │
│  Acara     │  │ Judul          Status     Terbit      ⋯      │ │
│  Komunitas │  │ ...                                          │ │
│  Lowongan  │  │                         ‹ 1 2 3 ›            │ │
│ ALUMNI     │  └──────────────────────────────────────────────┘ │
│  Pengajuan │                                                    │
│  Pengguna  │                                                    │
│ MASTER     │                                                    │
│  Jurusan   │                                                    │
│  Prodi     │                                                    │
│ SISTEM     │                                                    │
│  Pengaturan│                                                    │
│  Kelola    │                                                    │
│  Admin*    │                                                    │
│  Audit     │                                                    │
│  Trail*    │                                                    │
│────────────│                                                    │
│ ← Ke situs │                                                    │
└────────────┴──────────────────────────────────────────────────┘
* hanya tampil untuk superadmin
```

- **Sidebar**: komponen shadcn `Sidebar` (collapsible ke mode ikon di desktop, menjadi `Sheet` di mobile), menu dikelompokkan dengan `SidebarGroup`. Badge jumlah pengajuan alumni yang menunggu di menu "Pengajuan".
- **Header**: `SidebarTrigger`, `Breadcrumb`, dan `DropdownMenu` akun (profil, kembali ke situs, logout).
- **Ikon**: `lucide-react` (bawaan shadcn).

#### Pemetaan komponen

| Kebutuhan | Komponen shadcn |
|---|---|
| Daftar data (berita, acara, pengguna, dll.) | `Table` + **`DataTable`** (pola shadcn dengan TanStack Table), dengan pencarian, filter, sorting, dan paginasi **di sisi server** (query string Inertia) |
| Aksi per baris | `DropdownMenu` (Lihat, Edit, Hapus) |
| Konfirmasi hapus / cabut admin / tolak pengajuan | `AlertDialog` |
| Form create/edit | `Input`, `Textarea`, `Select`, `Switch`, `Checkbox`, `RadioGroup`, `Label` + `useForm` Inertia; error validasi dari Laravel ditampilkan di bawah field |
| Pilih banyak komunitas pada berita & acara | Multi-select dari `Popover` + `Command` (combobox dengan pencarian), item terpilih tampil sebagai `Badge` |
| Tanggal & waktu (acara, batas lowongan, terbit) | `Popover` + `Calendar` (date picker) + input jam |
| Form singkat (kategori, jurusan, prodi, tambah admin) | `Dialog` |
| Detail pengajuan alumni | `Sheet` dari kanan: data pemohon, daftar perekomendasi beserta status, riwayat log, tombol Verifikasi/Tolak |
| Status (draft, published, pending, verified, dll.) | `Badge` dengan varian per status |
| Pesan hasil aksi ("Berita berhasil disimpan") | `Sonner` (toast), dipicu dari flash message Laravel |
| Dashboard | `Card` untuk statistik + `Chart` (shadcn charts / Recharts) untuk grafik pendaftaran & verifikasi per bulan |
| Tab di halaman detail | `Tabs` |
| Foto/avatar pengguna | `Avatar` |
| Loading | `Skeleton` |
| Upload gambar | Komponen `ImageUpload` (disusun dari `Input type=file`, `Button`, `AspectRatio`) dengan pratinjau |
| Rich text editor (berita, acara, komunitas, lowongan) | TipTap dengan toolbar dari `Toggle`, `ToggleGroup`, `Button`, `Separator`, `Popover` (sisipkan tautan), dan `Dialog` (sisipkan gambar) |

#### Pola halaman CRUD

Semua modul konten mengikuti pola yang sama agar cepat dibangun dan mudah dipelajari:
1. **Index** — judul + tombol utama "Tambah …", `DataTable` dengan filter, aksi per baris.
2. **Create / Edit** — halaman tersendiri dengan layout dua kolom: konten utama di kiri (judul, rich text), panel samping di kanan berisi `Card` pengaturan (status, tanggal terbit, kategori, komunitas, gambar sampul). Tombol "Simpan" di header halaman.
3. **Hapus** — dari menu aksi, dengan `AlertDialog`.
4. Data master sederhana (kategori, jurusan, prodi) cukup di halaman index dengan `Dialog` untuk create/edit.

> shadcn/ui **hanya** dipakai di admin panel. Situs publik dan halaman pengguna memakai komponen sendiri (lihat 3.4).

### 3.4 Komponen Khas Situs (Publik & Halaman Pengguna)

Situs publik dan semua halaman pengguna yang login (profil, rekomendasi, pengaturan, direktori alumni) **tidak memakai shadcn/ui**. Tampilannya dibangun dari pustaka komponen sendiri di `resources/js/components/site/`, dengan gaya khas IKAPNL.

#### Aturan
- Halaman di luar `/admin` **dilarang** meng-import dari `components/ui` (shadcn) atau `components/admin`. Dipaksa lewat aturan ESLint `no-restricted-imports` untuk folder `pages/public`, `pages/account`, `pages/alumni`, dan `components/site`.
- Komponen dengan perilaku kompleks (modal, dropdown, popover, tabs) memakai **primitive tanpa gaya** dari Radix UI (`@radix-ui/react-dialog`, dll.) **hanya** untuk perilaku aksesibilitas: fokus terkunci di modal, navigasi keyboard, tutup dengan Esc, atribut ARIA. Seluruh tampilan (markup & class) ditulis sendiri. Ini bukan shadcn; shadcn hanyalah kumpulan gaya di atas primitive yang sama.
- Komponen hanya memakai token warna dari 3.2.

#### Ciri visual

| Aspek | Ketentuan |
|---|---|
| Huruf | **Plus Jakarta Sans** (dirancang di Indonesia) untuk judul & isi, juga dipakai di admin panel. Di-*self-host* lewat paket `@fontsource-variable/plus-jakarta-sans` (tanpa request ke Google Fonts, lebih cepat & tidak bergantung layanan luar), dengan fallback `system-ui, sans-serif`. Judul tebal (700–800) dengan tracking sedikit rapat; isi 400–500, ukuran dasar 16px, line-height 1.6 |
| Sudut | Tombol & input 8px, kartu 12px, avatar bulat penuh, badge berbentuk pil |
| Garis aksen | Garis kuning pendek (40×4px) di atas judul section — penanda khas IKAPNL yang konsisten di semua halaman |
| Bayangan | Minim. Kartu datar dengan border `border`; bayangan halus hanya saat hover dan pada modal/dropdown |
| Kepadatan | Lega: jarak antar section 64–96px di desktop, 48px di mobile; kontainer maks. 1200px |
| Ikon | `lucide-react`, stroke 1.75, ukuran 20px |
| Gerak | Transisi 150–200ms untuk hover/fokus; modal muncul dengan fade + naik 8px; menghormati `prefers-reduced-motion` |

#### Daftar komponen (`components/site/`)

| Kelompok | Komponen |
|---|---|
| Dasar | `Button` (varian: `primary` kuning, `dark` hitam, `outline`, `ghost`, `danger`; ukuran `sm`/`md`/`lg`; status loading), `IconButton`, `TextLink`, `Container`, `SectionHeading` (dengan garis aksen) |
| Form | `Field` (label + hint + pesan error), `TextInput`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `Switch`, `MonthYearPicker` (untuk pengalaman kerja), `TagInput` (keahlian), `EmailChipInput` (minta rekomendasi), `ImagePicker` (foto profil & sampul dengan crop) |
| Overlay | `Modal`, `Drawer` (mobile & filter), `Dropdown`, `Popover`, `Tooltip`, `ConfirmModal` |
| Tampilan data | `Card`, `Avatar` (fallback inisial di latar kuning), `Badge`, `Tag`, `VerifiedBadge`, `DateBadge` (kotak tanggal acara), `ProgressBar`, `Stepper`, `Tabs`, `Pagination`, `EmptyState`, `Skeleton` |
| Umpan balik | `Alert`/`Banner` (info, sukses, peringatan, error), `Toast` (dipicu flash message Laravel) |
| Navigasi | `SiteNavbar`, `UserMenu`, `MobileNav`, `SiteFooter`, `SideNav` (pengaturan), `IndicatorDot` (bulatan merah) |
| Konten | `NewsCard`, `EventCard`, `JobCard`, `CommunityCard`, `AlumniCard`, `ProseContent` (menampilkan HTML rich text dengan tipografi rapi) |

### 3.5 Halaman Pengguna

Halaman untuk pengguna yang login dibuat **menyatu dengan situs publik** (navbar & footer yang sama), bukan seperti dashboard aplikasi dengan sidebar. **Tidak ada halaman dashboard terpisah**: halaman **Profil Saya** (`/profile`) sekaligus menjadi halaman utama pengguna. Polanya mengikuti LinkedIn: kolom konten di tengah, kolom samping untuk informasi pendukung, dan menjadi satu kolom di mobile.

#### Navbar saat login

```
Desktop
┌──────────────────────────────────────────────────────────────────────┐
│ [Logo IKAPNL]  Berita  Acara  Komunitas  Lowongan  Alumni       (AV)● ▾│
└──────────────────────────────────────────────────────────────────────┘
                                                     ┌────────────────────┐
                                                     │ (AV) Nama Lengkap  │
                                                     │ email@contoh.com   │
                                                     │────────────────────│
                                                     │ Profil Saya        │
                                                     │ Permintaan Rekom. ●│
                                                     │ Pengaturan         │
                                                     │ Admin Panel*       │
                                                     │────────────────────│
                                                     │ Keluar             │
                                                     └────────────────────┘
Mobile
┌──────────────────────────────┐      ┌──────────────────────────────┐
│ [Logo IKAPNL]           ☰●   │  →   │ (AV) Nama Lengkap          ✕ │
└──────────────────────────────┘      │ Berita / Acara / Komunitas / │
                                      │ Lowongan / Alumni            │
                                      │──────────────────────────────│
                                      │ Profil Saya                  │
                                      │ Permintaan Rekomendasi     ● │
                                      │ Pengaturan · Keluar          │
                                      └──────────────────────────────┘
● = bulatan merah permintaan rekomendasi
```
- Menu "Alumni" (direktori) hanya tampil untuk alumni terverifikasi; untuk pengguna lain, menu ini mengarah ke halaman ajakan verifikasi.
- `*` Admin Panel hanya untuk admin/superadmin.
- **Tidak ada lonceng/fitur notifikasi.**

#### Indikator permintaan rekomendasi (bulatan merah)

Satu-satunya penanda "ada yang perlu ditindaklanjuti" di website.

| Aspek | Ketentuan |
|---|---|
| Kapan muncul | Pengguna (alumni terverifikasi) memiliki minimal satu permintaan rekomendasi berstatus `pending` yang belum kedaluwarsa, yaitu belum ditandai **Rekomendasikan** atau **Lewati** |
| Kapan hilang | Otomatis, begitu semua permintaan sudah direspons atau kedaluwarsa. Tidak ada aksi "tandai sudah dibaca" — membuka halaman saja tidak menghilangkan bulatan |
| Letak | (1) di sudut kanan atas avatar pada navbar desktop, (2) di menu "Permintaan Rekomendasi" dalam dropdown akun, (3) di tombol ☰ dan menu "Permintaan Rekomendasi" pada navigasi mobile |
| Tampilan | Bulatan merah `destructive` (`#DC2626`) diameter 10px dengan cincin putih 2px agar terlihat di atas foto. Tanpa angka. Jumlah pastinya terlihat di tab "Menunggu" pada `/recommendations` |
| Aksesibilitas | Teks tersembunyi untuk pembaca layar: "Ada permintaan rekomendasi yang menunggu tanggapan Anda" |
| Data | Shared prop Inertia `auth.user.has_pending_recommendations` (boolean), dihitung dengan query `exists` berindeks pada setiap request halaman. Tidak realtime/polling — diperbarui saat pengguna berpindah halaman |

#### Profil Saya (`/profile`) — halaman utama pengguna

Gabungan halaman profil dan ringkasan akun. Pengguna diarahkan ke sini **setelah login, registrasi, dan verifikasi email**.

```
┌──────────────────────────────────────────────┬─────────────────────┐
│ ████████████ SAMPUL (rasio 4:1) ███████████ ✏│ Kelengkapan Profil  │
│  (FOTO)                                      │ ▓▓▓▓▓▓░░░░ 60%      │
│  Nama Lengkap  [✔ Alumni Terverifikasi]      │ ☐ Tambah foto       │
│  Software Engineer di PT X                   │ ☐ Tambah keahlian   │
│  Lhokseumawe, Aceh · Teknik Informatika '15  │─────────────────────│
│                                     [✏ Edit] │ Privasi             │
├──────────────────────────────────────────────┤ Email: disembunyikan│
│ KARTU STATUS VERIFIKASI                      │ HP: ditampilkan     │
│ (hanya bila belum/baru terverifikasi,        │ [Atur privasi]      │
│  ditolak, atau dicabut)                      │─────────────────────│
├──────────────────────────────────────────────┤ 👁 Lihat sebagai    │
│ Permintaan Rekomendasi (2)          ● ›      │   alumni lain       │
│ [kartu pemohon] [Rekomendasikan] [Lewati]    │─────────────────────│
│ (hanya alumni, hanya bila ada yang menunggu) │ Acara Terdekat      │
├──────────────────────────────────────────────┤ ▪ 12 NOV ...        │
│ Tentang                                   ✏  │ ▪ 20 NOV ...        │
├──────────────────────────────────────────────┤─────────────────────│
│ Pendidikan di PNL                         ✏  │ Lowongan Terbaru    │
├──────────────────────────────────────────────┤ ▪ ...               │
│ Pengalaman Kerja                       ＋ ✏  │ ▪ ...               │
│ ▪ Posisi · Perusahaan · 2020–sekarang        │                     │
├──────────────────────────────────────────────┤                     │
│ Pendidikan Lain                        ＋ ✏  │                     │
├──────────────────────────────────────────────┤                     │
│ Keahlian  [Laravel] [React] [SQL]         ✏  │                     │
├──────────────────────────────────────────────┤                     │
│ Kontak & Tautan                           ✏  │                     │
└──────────────────────────────────────────────┴─────────────────────┘
```

**Kolom utama** (urutan dari atas):
1. **Header profil** — sampul, foto, nama, badge, headline, domisili, prodi & angkatan, tombol edit.
2. **Kartu status verifikasi** (lihat di bawah) — tampil selama pengguna belum terverifikasi, sekali setelah baru terverifikasi, atau saat ditolak/dicabut. Alumni yang sudah lama terverifikasi tidak melihat kartu ini.
3. **Permintaan Rekomendasi** — hanya untuk alumni dan hanya bila ada permintaan yang menunggu. Menampilkan maks. 3 kartu pemohon dengan tombol **Rekomendasikan** / **Lewati** langsung di tempat, plus tautan "Lihat semua" ke `/recommendations`.
4. **Bagian-bagian profil** — Tentang, Pendidikan di PNL, Pengalaman Kerja, Pendidikan Lain, Keahlian, Kontak & Tautan. Setiap bagian adalah `Card` dengan tombol ✏ yang membuka `Modal` edit; bagian kosong menampilkan `EmptyState` dengan ajakan (mis. "Belum ada pengalaman kerja. ＋ Tambahkan").

**Kolom samping:**
- **Kelengkapan profil** — persentase + daftar langkah yang belum dilakukan.
- **Privasi** — ringkasan siapa yang bisa melihat email/no. HP dan apakah tampil di direktori, dengan tautan ke `/settings/privacy`.
- **Lihat sebagai alumni lain** — mode pratinjau yang menampilkan profil persis seperti dilihat alumni lain (data privat disembunyikan), agar pemilik yakin dengan pengaturan privasinya.
- **Acara terdekat** (3 acara) dan **Lowongan terbaru** (3 lowongan), masing-masing dengan tautan "Lihat semua".

**Mobile** (satu kolom): Header → Kartu status verifikasi → Permintaan rekomendasi → Kelengkapan profil → Bagian-bagian profil → Privasi & Lihat sebagai → Acara terdekat → Lowongan terbaru.

#### Kartu status verifikasi

Satu komponen `VerificationBanner` dengan tampilan berbeda per kondisi:

| Kondisi | Tampilan | Aksi |
|---|---|---|
| Pendidikan di PNL belum diisi | Kartu `surface`, ikon 🎓: "Lengkapi data pendidikan di PNL untuk mengajukan verifikasi alumni." | `Lengkapi Data` (outline) → buka modal Pendidikan di PNL |
| Siap mengajukan | Kartu putih dengan garis kiri kuning tebal: "Verifikasi status alumni Anda untuk mengakses direktori & jejaring alumni." | `Ajukan Verifikasi` (primary) → modal minta rekomendasi |
| Menunggu | `Stepper`/`ProgressBar` "2 dari 3 rekomendasi", daftar perekomendasi (avatar, nama, status), waktu kedaluwarsa | `Ganti` di samping perekomendasi berstatus "Tidak dapat merekomendasikan" |
| Baru terverifikasi | Kartu kuning: "🎉 Selamat! Anda kini Alumni Terverifikasi." (tampil sekali, bisa ditutup) | `Jelajahi Direktori Alumni` (dark) |
| Ditolak admin / dicabut | `Banner` peringatan dengan penjelasan singkat | `Hubungi Admin` / `Ajukan Ulang` (jika ditolak) |

#### Modal minta rekomendasi

```
┌───────────────────────────────────────────────────┐
│ Minta Rekomendasi Alumni                        ✕ │
│ Masukkan email 3–5 alumni terverifikasi yang      │
│ mengenal Anda. Mereka akan diminta mengonfirmasi  │
│ bahwa Anda alumni PNL.                            │
│ ⓘ Beri tahu mereka agar login ke website IKAPNL  │
│   untuk memberikan rekomendasi.                   │
│ ┌───────────────────────────────────────────────┐ │
│ │ (BS) Budi Santoso ✕  (RA) Rina A. ✕  ketik... │ │
│ └───────────────────────────────────────────────┘ │
│ ✖ andi@mail.com belum terdaftar sebagai alumni    │
│   terverifikasi IKAPNL.                           │
│ 2 email valid · minimal 3, maksimal 5             │
│                                                   │
│                       [Batal]  [Kirim Permintaan] │
└───────────────────────────────────────────────────┘
```
- Email dipisah dengan Enter, koma, atau spasi; tempel banyak email sekaligus juga didukung.
- Chip valid: avatar + nama; hover/ketuk → kartu pratinjau (foto, nama, email, jurusan, prodi, angkatan).
- Mobile: modal menjadi layar penuh (`Drawer` dari bawah).

#### Profil alumni lain (`/alumni/{username}`)

- Tata letak sama dengan bagian profil di Profil Saya, tetapi **tanpa** tombol edit, kartu status verifikasi, permintaan rekomendasi, kelengkapan profil, dan ringkasan privasi.
- Header menampilkan tombol kontak (WhatsApp, Email) bila diizinkan pemilik.
- Kolom samping berisi "Alumni seangkatan/seprodi lainnya".
- Data yang tampil mengikuti aturan visibilitas di 4.6.

#### Permintaan Rekomendasi (`/recommendations`)

- `Tabs`: **Menunggu** (dengan jumlah) dan **Riwayat**.
- Kartu pemohon: avatar, nama, headline, jurusan & prodi, angkatan–lulus, NIM (jika ada), sisa waktu ("kedaluwarsa dalam 9 hari"), tautan "Lihat profil".
- Tombol `Rekomendasikan` (primary) dan `Lewati` (ghost). Keduanya membuka `ConfirmModal` berisi teks pernyataan dari 4.7.
- Riwayat menampilkan keputusan yang sudah diberikan (tanpa bisa diubah).

#### Pengaturan (`/settings/*`)

- Dua kolom: `SideNav` di kiri (Akun, Password, Privasi), form dalam `Card` di kanan. Di mobile, `SideNav` menjadi tab horizontal di atas.
- **Akun**: nama, username (dengan pratinjau URL profil), email.
- **Password**: password lama, baru, konfirmasi.
- Tidak ada pengaturan 2FA/passkey maupun hapus akun (di luar cakupan, lihat 1).
- **Privasi**: `Switch` untuk tampilkan email, tampilkan no. HP, tampil di direktori alumni — masing-masing dengan penjelasan siapa yang bisa melihat.

#### Direktori Alumni (`/alumni`)

- Desktop: panel filter di kiri (jurusan, prodi, tahun masuk, tahun lulus, domisili), kolom pencarian di atas, grid `AlumniCard` 3 kolom.
- Mobile: tombol "Filter" membuka `Drawer`; grid 1 kolom.
- `AlumniCard`: strip sampul tipis, avatar, nama + `VerifiedBadge`, headline, prodi · angkatan, domisili.

### 3.6 Tanpa Mode Gelap

Website **hanya memiliki tampilan terang**. Tidak ada mode gelap, tidak ada tombol pengaturan tema, dan tampilan tidak mengikuti pengaturan gelap sistem operasi/browser.

Laravel React Starter Kit bawaan memiliki fitur appearance (terang/gelap/sistem), sehingga perlu **dihapus** saat setup (nama file dapat sedikit berbeda tergantung versi starter kit):
- Halaman & route pengaturan appearance (`/settings/appearance`) beserta komponen pemilih tema.
- Hook `use-appearance` dan pemanggilan `initializeTheme()` di `resources/js/app.tsx`.
- Script inline pendeteksi tema dan class `dark` di `resources/views/app.blade.php`.
- Middleware `HandleAppearance` dan pendaftarannya di `bootstrap/app.php`, serta cookie `appearance`.
- Blok `.dark { ... }` dan `@custom-variant dark` di `resources/css/app.css`.
- Semua class `dark:` di komponen (termasuk komponen shadcn hasil generate).

Ditambahkan:
- `:root { color-scheme: light; }` di CSS dan `<meta name="color-scheme" content="light">` di `app.blade.php`, agar elemen bawaan browser (input, scrollbar, date picker) tetap terang meskipun sistem operasi memakai mode gelap.
- Pemeriksaan di CI/lint: build gagal jika ditemukan class `dark:` atau selector `.dark` di `resources/`.

### 3.7 Responsif

Seluruh halaman — situs publik, halaman pengguna, **dan admin panel** — wajib nyaman dipakai dari ponsel hingga desktop. Banyak alumni kemungkinan besar membuka website dari ponsel, sehingga desain dikerjakan **mobile-first**: tampilan ponsel dirancang dulu, lalu diperluas untuk layar besar.

#### Breakpoint (bawaan Tailwind)

| Nama | Lebar minimum | Target perangkat |
|---|---|---|
| (default) | 0 | Ponsel (diuji mulai 360px) |
| `sm` | 640px | Ponsel lebar / landscape |
| `md` | 768px | Tablet portrait |
| `lg` | 1024px | Tablet landscape / laptop kecil |
| `xl` | 1280px | Desktop |

#### Aturan umum
- **Tidak boleh ada scroll horizontal** pada lebar 360px ke atas (kecuali di dalam tabel admin yang memang dibuat bisa digeser).
- Jarak tepi kontainer: 16px di ponsel, 24px di tablet, 32px di desktop; kontainer maks. 1200px.
- **Area sentuh minimal 44×44px** untuk tombol, ikon, tautan menu, chip, dan switch.
- Ukuran teks dasar 16px di semua layar (juga mencegah iOS melakukan zoom otomatis saat input difokuskan). Judul mengecil di ponsel (mis. H1 32px di ponsel → 48px di desktop).
- Gambar memakai `srcset`/ukuran responsif dan `loading="lazy"`; rasio sampul dijaga dengan `aspect-ratio`.
- Konten rich text (`ProseContent`): gambar & video maks. lebar 100%, tabel dibungkus agar bisa digeser, tautan panjang dipotong (`break-words`).
- Hover tidak boleh menjadi satu-satunya cara mengakses informasi (mis. kartu pratinjau chip email juga muncul saat diketuk).
- Form selalu satu kolom di ponsel; dua kolom hanya mulai `md` bila memang berkaitan (mis. tahun masuk & tahun lulus).

#### Perilaku per bagian

| Bagian | Ponsel | Tablet (`md`) | Desktop (`lg`+) |
|---|---|---|---|
| Navbar situs | Logo + ☰ (membuka `Drawer` penuh) | Sama seperti ponsel | Menu lengkap + avatar |
| Beranda (publik) | Semua section 1 kolom; kartu berita/acara bisa digeser horizontal (carousel dengan snap) | Grid 2 kolom | Grid 3–4 kolom |
| Daftar berita/acara/lowongan/komunitas | 1 kolom; filter di `Drawer` | 2 kolom | 3 kolom, filter di samping atau di atas |
| Detail berita/acara | Satu kolom, gambar sampul penuh lebar | Satu kolom | Konten + kolom samping (berita terkait / info acara) |
| Profil Saya | 1 kolom dengan urutan prioritas (lihat 3.5) | 1 kolom | Konten + kolom samping |
| Profil alumni lain | 1 kolom; kolom samping pindah ke bawah | 1 kolom | Konten + kolom samping |
| Modal (edit profil, minta rekomendasi, konfirmasi) | Layar penuh / `Drawer` dari bawah, tombol aksi menempel di bawah layar | Modal di tengah | Modal di tengah |
| Direktori alumni | 1 kolom, filter di `Drawer` | 2 kolom | Filter di kiri + grid 3 kolom |
| Pengaturan | `SideNav` menjadi tab horizontal yang bisa digeser | Sama seperti ponsel | `SideNav` di kiri |
| **Admin: sidebar** | Tersembunyi, dibuka lewat `SidebarTrigger` (`Sheet`) | Sama seperti ponsel | Sidebar tetap, bisa diciutkan ke ikon |
| **Admin: tabel data** | Kolom penting saja (judul, status, aksi), sisanya disembunyikan; tabel bisa digeser horizontal | Kolom lebih lengkap | Semua kolom |
| **Admin: form create/edit** | Satu kolom; panel pengaturan (status, kategori, sampul) pindah ke bawah konten; tombol Simpan menempel di bawah layar | Satu kolom | Dua kolom (konten + panel samping) |
| **Admin: toolbar editor TipTap** | Tombol utama saja, sisanya di menu "⋯"; toolbar menempel di atas saat scroll | Lengkap, membungkus ke baris baru | Lengkap |

#### Pengujian responsif
- Setiap halaman dicek pada lebar **360px, 768px, 1024px, dan 1280px** sebelum dianggap selesai.
- Pengujian browser otomatis (mis. Playwright atau Pest Browser Testing) untuk alur utama di viewport ponsel dan desktop: registrasi, edit profil, minta rekomendasi, merespons rekomendasi, dan membuat berita di admin.
- Pemeriksaan manual di perangkat nyata (minimal satu Android & satu iPhone) sebelum rilis.

---

## 4. Modul Fitur

### 4.1 Berita

- Dibuat dan dikelola oleh **admin**.
- Field: judul, slug, ringkasan (excerpt), konten (rich text), gambar sampul, kategori, **komunitas terkait (opsional, bisa lebih dari satu)**, status (`draft` / `published`), tanggal terbit.
- Saat membuat berita, admin dapat **memilih satu atau beberapa komunitas** untuk dikaitkan (multi-select), atau tidak memilih sama sekali.
- Semua berita (terkait komunitas maupun tidak) tampil di halaman **Berita** utama. Berita yang terkait komunitas juga tampil di halaman profil **setiap** komunitas yang dikaitkan, dan diberi label nama komunitas-komunitas tersebut.
- Halaman publik: daftar (paginasi, filter kategori & komunitas, pencarian judul) dan detail (dengan berita terkait).

### 4.2 Acara

- Dibuat dan dikelola oleh **admin**.
- Field: judul, slug, deskripsi (rich text), gambar sampul, waktu mulai & selesai, tipe lokasi (`offline` / `online` / `hybrid`), alamat lokasi, tautan online, tautan pendaftaran eksternal (opsional), **komunitas terkait (opsional, bisa lebih dari satu)**, status (`draft` / `published`).
- Sama seperti berita, saat membuat/mengedit acara admin dapat **memilih satu atau beberapa komunitas** (multi-select) atau tidak memilih sama sekali. Kaitannya disimpan di `community_posts` dengan `post_type = 'event'`.
- Semua acara tampil di halaman **Acara** utama. Acara yang terkait komunitas juga tampil di halaman setiap komunitas yang dikaitkan, dan diberi label nama komunitasnya.
- Halaman publik: tab **Akan Datang** dan **Sudah Lewat** (filter komunitas, pencarian judul), detail acara (tombol "Tambahkan ke Kalender" via file `.ics` sebagai nilai tambah opsional).

### 4.3 Komunitas

- Dibuat dan dikelola oleh **admin**.
- Fase ini hanya ada dua hal:
  1. **Profil komunitas** — field: nama, slug, foto profil komunitas, gambar sampul, deskripsi singkat, konten profil, kontak, tautan media sosial.
     - **Konten profil** ditulis dengan editor rich text (TipTap), sama seperti menulis artikel/berita: heading, paragraf, daftar, gambar, tautan, dll.
     - Komunitas **tidak memiliki status draft/published**. Begitu disimpan admin, komunitas langsung tampil di halaman publik.
  2. **Berita & acara komunitas** — memakai modul Berita (4.1) dan Acara (4.2) utama, bukan tabel terpisah. Kaitan berita/acara ↔ komunitas disimpan di tabel `community_posts` (lihat 5.2), yang dirancang umum untuk "postingan komunitas" agar ke depan bisa menampung jenis postingan lain (mis. postingan anggota ala Facebook/forum) tanpa membuat tabel kaitan baru.
- Halaman publik:
  - **Daftar komunitas**: kartu berisi foto profil + nama + deskripsi singkat.
  - **Detail komunitas**: gambar sampul di bagian atas, foto profil (bulat, menumpuk di tepi bawah sampul) beserta nama, lalu `Tabs`:
    - **Profil** — konten profil komunitas (default).
    - **Berita** — berita yang terkait komunitas, terbaru di atas.
    - **Acara** — acara yang terkait komunitas; acara akan datang di atas, acara yang sudah lewat di bawahnya.
    - Tab Berita/Acara yang kosong tetap tampil dengan `EmptyState` ("Belum ada acara dari komunitas ini").
- Jika komunitas dihapus (soft delete), berita & acara terkait **tidak ikut terhapus**; hanya kaitannya yang tidak lagi ditampilkan.

### 4.4 Lowongan Kerja

- Fase ini **hanya admin** yang membuat dan mengelola lowongan.
- Field: judul posisi, slug, nama perusahaan, logo perusahaan, lokasi, tipe kerja (`full_time` / `part_time` / `contract` / `internship` / `freelance`), sistem kerja (`onsite` / `remote` / `hybrid`), rentang gaji (opsional), deskripsi & kualifikasi (rich text), cara melamar (URL / email), batas waktu, status (`draft` / `published` / `closed`).
- Lowongan yang melewati batas waktu otomatis dianggap tutup (scheduled command harian atau dicek saat query).
- Halaman publik: daftar (filter tipe kerja, sistem kerja, lokasi; pencarian) dan detail.

### 4.5 Profil Pengguna (ala LinkedIn)

Setiap pengguna yang sudah registrasi memiliki halaman profil yang bisa dilengkapi secara bertahap. Profil **tidak** sama dengan verifikasi alumni: pengguna boleh punya profil lengkap tanpa pernah mengajukan verifikasi.

#### Bagian-bagian profil

| Bagian | Isi | Keterangan |
|---|---|---|
| **Header** | Foto profil, foto sampul, nama, headline (mis. "Software Engineer di PT X"), domisili sekarang (kota, provinsi), badge **Alumni Terverifikasi** | Badge muncul otomatis jika status alumni `verified` |
| **Tentang** | Ringkasan diri (teks biasa, maks. ~2.000 karakter) | |
| **Pendidikan di PNL** | Jurusan, program studi, jenjang, tahun masuk, tahun lulus, NIM (**opsional**) | Wajib diisi sebelum bisa mengajukan verifikasi alumni |
| **Pengalaman Kerja** | Banyak entri: posisi, perusahaan/instansi, tipe pekerjaan, lokasi, tanggal mulai, tanggal selesai / "masih bekerja di sini", deskripsi | Diurutkan dari yang terbaru |
| **Pendidikan Lain** | Banyak entri: institusi, jenjang, jurusan, tahun mulai & selesai | Mis. lanjut S1/S2 di kampus lain |
| **Keahlian** | Daftar tag keahlian (maks. ~20) | |
| **Kontak & Tautan** | No. HP/WhatsApp, email (dari akun), LinkedIn, website, media sosial | Diatur visibilitasnya (lihat 4.6) |

#### Cara edit
- Halaman `/profile` menampilkan profil milik sendiri dengan tombol ✏️ di tiap bagian.
- Edit tiap bagian dilakukan lewat **modal/drawer**, simpan per bagian (tidak perlu satu form panjang).
- Entri pengalaman kerja & pendidikan lain: tambah / edit / hapus lewat modal.
- Indikator **kelengkapan profil** (mis. "Profil 60% lengkap") dengan saran bagian yang belum diisi.

#### Siapa yang bisa melihat profil

| Profil milik | Dapat dilihat oleh |
|---|---|
| Alumni terverifikasi | Pemilik, sesama alumni terverifikasi (lewat direktori, `/alumni/{username}`), admin |
| Pengguna belum terverifikasi | Pemilik, admin, dan alumni yang sedang dimintai rekomendasi olehnya (hanya selama permintaan aktif). **Tidak tampil di direktori alumni.** |

### 4.6 Direktori Alumni

- **Hanya dapat diakses oleh alumni terverifikasi.** Tamu dan pengguna yang belum terverifikasi yang membuka `/alumni` melihat halaman ajakan: tamu diarahkan untuk login/registrasi, pengguna diarahkan untuk mengajukan verifikasi alumni.
- Menampilkan hanya alumni dengan status `verified` dan `show_in_directory = true`. Pengguna yang belum terverifikasi tidak pernah muncul.
- Filter: jurusan, program studi, tahun masuk, tahun lulus, domisili; pencarian nama, perusahaan, atau keahlian.
- Kartu direktori: foto, nama, headline, prodi & angkatan, domisili → klik ke halaman profil.
- Visibilitas data profil bagi sesama alumni:

| Data | Alumni terverifikasi lain |
|---|---|
| Nama, foto, sampul, headline, domisili, tentang, pendidikan di PNL, pengalaman kerja, pendidikan lain, keahlian | ✅ |
| No. HP, email | ✅ jika diizinkan pemilik (`show_phone`, `show_email`) |
| LinkedIn, website, media sosial | ✅ |
| NIM, tanggal lahir | ❌ (hanya pemilik & admin) |

- Alumni dapat memilih untuk **disembunyikan dari direktori** (tetap terverifikasi).
- Beranda boleh menampilkan **jumlah** alumni terverifikasi sebagai statistik, tanpa menampilkan data perorangan.

### 4.7 Verifikasi Alumni

#### Syarat
- Email sudah diverifikasi.
- Bagian **Pendidikan di PNL** sudah diisi (jurusan, prodi, tahun masuk, tahun lulus). NIM **opsional**, karena ada alumni yang lupa NIM-nya atau akun lamanya hilang.
- Foto profil disarankan (membantu perekomendasi mengenali), tetapi tidak wajib.

#### Alur pengguna
1. Di halaman Profil Saya (`/profile`), pengguna yang belum terverifikasi melihat kartu **"Verifikasi status alumni Anda"** dengan tombol **Ajukan Verifikasi**. Jika data Pendidikan di PNL belum lengkap, tombol mengarahkan untuk melengkapinya terlebih dahulu.
2. Klik tombol → muncul **modal "Minta Rekomendasi Alumni"**:
   - Pengguna **tidak memilih dari daftar alumni**. Ia harus **memasukkan alamat email** alumni yang dikenalnya dan ingin dimintai rekomendasi.
   - Input berupa daftar email (tombol "+ Tambah email"), **minimal N dan maksimal 5**, dengan N = `max(3, ambang batas rekomendasi)`.
   - Setiap email dicek saat diketik/ditempel (debounce) atau saat input kehilangan fokus:
     - **Valid** → seperti di Gmail, email berubah menjadi **chip** berisi foto profil + nama pemilik. Saat chip di-hover/diketuk, muncul **kartu pratinjau** kecil: foto, nama, email, jurusan & prodi, angkatan. Pemohon bisa memastikan tidak salah orang, lalu menghapus chip (✕) jika keliru.
     - ❌ "Email ini belum terdaftar sebagai alumni terverifikasi IKAPNL." — berlaku juga untuk email yang terdaftar tetapi belum terverifikasi, dan alumni yang belum punya akun.
     - ❌ "Anda tidak dapat memasukkan email sendiri." / "Email sudah dimasukkan."
   - Penghitung terlihat: "3 email valid (min. 3, maks. 5)". Tombol **Kirim Permintaan** baru aktif setelah jumlah email valid mencukupi.
3. Setelah dikirim, modal tertutup dan banner berubah menjadi **status menunggu**:
   > ⏳ Menunggu rekomendasi — 1 dari 3 rekomendasi diterima
   - Daftar perekomendasi ditampilkan (foto, nama, email) beserta status: **Sudah merekomendasikan** / **Belum merespons** / **Tidak dapat merekomendasikan** (untuk yang memilih "Lewati" atau kedaluwarsa, tanpa membedakan keduanya).
   - Perekomendasi berstatus **Tidak dapat merekomendasikan** bisa **diganti** dengan memasukkan email alumni lain lewat modal yang sama (total permintaan aktif tetap maksimal 5).
4. Ketika rekomendasi mencapai ambang batas, status otomatis menjadi **Alumni Terverifikasi** dan badge muncul di profilnya. Pengguna melihat kartu ucapan selamat saat membuka Profil Saya (tidak ada email/notifikasi).

Validasi (frontend **dan** backend, backend menjadi acuan):
- Email harus milik akun dengan status alumni `verified`. Alumni yang belum punya akun **tidak bisa** dimintai rekomendasi, dan tidak ada fitur undangan.
- Tidak boleh email sendiri, dan tidak boleh duplikat.
- Jumlah email saat pengajuan: N–5 (N = `max(3, ambang batas)`).
- Satu pengguna hanya punya satu pengajuan aktif.

#### Alur perekomendasi
- **Tidak ada email atau notifikasi** ke perekomendasi. Permintaan baru ditandai dengan **bulatan merah** di navigasi (lihat 3.5) dan muncul di halaman Profil Saya saat perekomendasi login. Karena itu modal minta rekomendasi menyarankan pemohon untuk menghubungi sendiri alumni yang dimintai rekomendasi.
- Halaman **Permintaan Rekomendasi** (`/recommendations`) menampilkan kartu pemohon: foto, nama, headline, jurusan, prodi, tahun masuk & lulus, NIM (jika diisi), serta tautan ke profilnya.
- **Tidak ada tombol "Tolak".** Hanya dua pilihan:

| Tombol | Teks konfirmasi | Efek |
|---|---|---|
| **Rekomendasikan** (primer) | "Saya mengenal [Nama] dan menyatakan bahwa ia adalah alumni Politeknik Negeri Lhokseumawe." | Dihitung sebagai 1 rekomendasi |
| **Lewati** (sekunder) | "Saya tidak cukup mengenal [Nama]. Permintaan ini akan dilewati tanpa pemberitahuan penolakan." | Tidak dihitung; pemohon hanya melihat "Tidak dapat merekomendasikan" dan bisa mengganti perekomendasi |

- Jika tidak direspons dalam **14 hari**, permintaan kedaluwarsa dan diperlakukan sama seperti "Lewati".
- Keputusan **Rekomendasikan** tidak dapat ditarik kembali setelah pengajuan selesai.

#### Penentuan status
- Pengajuan **terverifikasi otomatis** ketika jumlah rekomendasi mencapai **ambang batas** yang diatur admin di halaman **Pengaturan** (lihat 4.8).
- Karena tidak ada penolakan, pengajuan tidak pernah gagal secara otomatis. Jika rekomendasi belum cukup, pengajuan tetap `pending` dan pemohon diminta mengganti perekomendasi yang "Tidak dapat merekomendasikan".
- Admin dapat **memverifikasi atau menolak pengajuan secara manual** (mis. untuk kasus penyalahgunaan), serta **mencabut** status alumni.

#### Peran admin dalam verifikasi
- **Bootstrap**: di awal belum ada alumni terverifikasi, sehingga alumni pertama yang mendaftar **diverifikasi manual oleh admin** satu per satu (mis. pengurus IKAPNL). Alumni yang diverifikasi manual inilah yang kemudian bisa memberi rekomendasi.
- Verifikasi manual tetap tersedia selamanya (bukan hanya di awal), mis. untuk alumni yang tidak mengenal cukup banyak alumni lain di website.
- Verifikasi manual dilakukan dari halaman detail pengguna di admin panel (`/admin/users/{user}`), untuk pengguna berstatus `unverified`, `pending`, atau `rejected`. Syaratnya pengguna sudah mengisi Pendidikan di PNL. Jika ada pengajuan `pending`, permintaan rekomendasi yang belum direspons otomatis dibatalkan (`cancelled`).
- Admin dapat melihat riwayat rekomendasi tiap pengajuan (siapa merekomendasikan, siapa melewati, siapa kedaluwarsa).
- Admin mendapat penanda jika NIM yang diisi sama dengan NIM alumni lain (NIM tidak diwajibkan unik, tetapi duplikat patut dicek).
- Aksi verifikasi penting dicatat di audit trail (lihat 4.9). Riwayat lengkap siapa merekomendasikan/melewati tetap tersimpan permanen di `recommendation_requests`.

#### Diagram status alumni

```
unverified ──submit──► pending ──(rekomendasi ≥ ambang batas / admin verifikasi)──► verified
                         │                                                           │
                         │ admin menolak                                admin mencabut │
                         ▼                                                           ▼
                      rejected ──submit ulang──► pending                          revoked
```

#### Status permintaan rekomendasi

`pending` → `approved` (Rekomendasikan) | `skipped` (Lewati) | `expired` | `cancelled` (diganti pemohon, atau pengajuan selesai sebelum direspons)

#### Pencegahan penyalahgunaan
- Karena pengecekan email menampilkan pratinjau profil, endpoint-nya dibatasi ketat agar tidak dipakai untuk mengumpulkan data alumni lewat tebak-tebakan email:
  - hanya bisa dipakai pengguna yang memenuhi syarat pengajuan (email terverifikasi, Pendidikan di PNL terisi, belum terverifikasi sebagai alumni);
  - rate limit, mis. 20 cek per jam per pengguna;
  - pratinjau **hanya** berisi foto, nama, email yang diketik, jurusan, prodi, dan angkatan — tanpa no. HP, domisili, pekerjaan, atau data lain, dan tanpa memedulikan pengaturan `show_in_directory`;
  - pengecekan **tidak** dicatat satu per satu (agar database tidak membengkak); yang dicatat ke audit trail hanya saat pengguna **mencapai batas rate limit**, sebagai tanda kemungkinan penyalahgunaan.
- Rate limit pengiriman pengajuan & penggantian perekomendasi.
- Batas total permintaan per pengajuan (mis. maksimal 10 sepanjang satu pengajuan, termasuk penggantian).
- Admin dapat melihat siapa saja yang merekomendasikan akun yang kemudian dicabut, untuk tindak lanjut.

### 4.8 Pengaturan Sistem (Admin)

Halaman `/admin/settings` untuk nilai yang bisa diubah admin tanpa deploy ulang. Fase ini berisi:

| Key | Label di UI | Default | Aturan |
|---|---|---|---|
| `alumni.required_recommendations` | Jumlah rekomendasi yang dibutuhkan | 3 | Angka 1–5 |

Perilaku saat nilai diubah:
- Minimal email saat pengajuan baru otomatis menyesuaikan: `max(3, nilai baru)`.
- Pengajuan `pending` yang sudah ada **dievaluasi ulang** dengan nilai baru (job di queue). Jika nilai diturunkan dan rekomendasi pemohon sudah mencukupi, pemohon langsung terverifikasi. Jika dinaikkan, pemohon dengan permintaan aktif kurang dari nilai baru dapat menambah email hingga total maksimal 5.
- Setiap perubahan dicatat di audit trail beserta nilai lama → baru (lihat 4.9).

Nilai disimpan di tabel `settings` dan di-cache; diakses lewat service `Settings` (mis. `settings('alumni.required_recommendations')`).

### 4.9 Audit Trail

Catatan sederhana **siapa melakukan apa, terhadap data apa, dan kapan** — cukup untuk menelusuri kejadian, tanpa membuat database membengkak.

#### Prinsip agar tetap ringan
1. **Satu tabel saja**, `audit_logs`. Menggantikan tabel log terpisah (verifikasi alumni, perubahan role, perubahan pengaturan) yang sebelumnya direncanakan.
2. **Hanya aksi penting** yang dicatat (daftar di bawah). Aktivitas bervolume tinggi **tidak dicatat**: melihat halaman, login, edit profil pengguna, pengecekan email perekomendasi, pencarian.
3. **Tidak menyimpan isi data.** Untuk perubahan, yang disimpan hanya **nama field yang berubah** (mis. `["title","status"]`), bukan isi sebelum/sesudah. Isi rich text tidak pernah disimpan. Pengecualian: nilai pendek yang memang penting untuk ditelusuri (status, role, nilai pengaturan) disimpan sebagai `from` → `to`.
4. **Dicatat secara eksplisit** lewat satu service (`AuditLogger`) di titik aksi (service/controller), **bukan** observer model otomatis yang mencatat semua perubahan.
5. **Dibersihkan otomatis**: log lebih tua dari **365 hari** dihapus oleh scheduler harian (Laravel `Prunable` + `model:prune`). Masa simpan diatur di `config/audit.php` (`retention_days`). Data penting yang sifatnya permanen tetap ada di tabel aslinya (mis. `recommendation_requests`, `role_user`, `alumni_profiles.verified_at`).
6. **Tanpa paket tambahan** (mis. spatie/laravel-activitylog), cukup satu model, satu service, dan satu enum.

Perkiraan volume: aksi admin & verifikasi diperkirakan puluhan per hari → di bawah ±20.000 baris per tahun, dan tidak bertambah terus karena dibersihkan setelah 365 hari.

#### Aksi yang dicatat (enum `AuditAction`)

| Area | Aksi | Isi `properties` |
|---|---|---|
| Konten (berita, acara, komunitas, lowongan) | `created`, `updated`, `deleted`, `published`, `unpublished` | `updated`: daftar field yang berubah; `published`/`unpublished`: — |
| Master data (kategori berita, jurusan, prodi) | `created`, `updated`, `deleted` | daftar field yang berubah |
| Pengguna & role | `admin_granted`, `admin_revoked` | — (subjek = akun yang diubah) |
| Verifikasi alumni | `alumni_application_submitted`, `alumni_auto_verified`, `alumni_admin_verified`, `alumni_admin_rejected`, `alumni_revoked` | `note` alasan (untuk tolak/cabut, opsional) |
| Pengaturan | `setting_updated` | `key`, `from`, `to` |
| Keamanan | `email_check_throttled` | — (pengguna mencapai rate limit cek email) |

Nama aksi disimpan dengan awalan area agar mudah difilter, mis. `news.updated`, `user.admin_granted`, `alumni.admin_verified`, `setting.updated`.

#### Tampilan di admin panel

- Halaman **`/admin/audit-logs`**, **khusus superadmin** (karena isinya termasuk aktivitas sesama admin). Hanya-baca: tidak ada tombol edit atau hapus.
- `DataTable` dengan kolom: waktu, pelaku (avatar + nama, atau "Sistem"), aksi (`Badge`), subjek (judul/nama data + tautan bila masih ada), keterangan singkat.
- Filter: rentang tanggal, pelaku, area/aksi, jenis subjek. Paginasi di server.
- Klik baris → `Sheet` berisi detail: semua kolom + `properties` dalam bentuk yang mudah dibaca (mis. "Field yang diubah: judul, status").
- Di halaman detail pengguna (`/admin/users/{user}`) dan detail pengajuan alumni ada bagian **Riwayat** yang menampilkan log dengan subjek tersebut (bisa dilihat semua admin).
- Teks keterangan dibentuk saat ditampilkan dari `action` + `properties` lewat file terjemahan (tidak disimpan sebagai kalimat di database), sehingga tetap ringkas dan mudah diterjemahkan.

---

## 5. Model Data

### 5.1 Diagram relasi (ringkas)

```
users *──* roles                         (pivot role_user)
users 1──1 profiles
users 1──* work_experiences
users 1──* educations                    (pendidikan lain)
users 1──1 alumni_profiles ──* recommendation_requests *──1 users (perekomendasi)
              │
              ├──* majors 1──* study_programs
users 1──* news *──* communities         (lewat community_posts, post_type = 'news')
users 1──* events *──* communities       (lewat community_posts, post_type = 'event')
users 1──* events
users 1──* job_vacancies
news *──1 news_categories
settings
```

### 5.2 Tabel

**users**
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| name | varchar | |
| username | varchar unique | untuk URL profil `/alumni/{username}`, dibuat otomatis dari nama, bisa diubah |
| email | varchar unique | |
| email_verified_at | timestamp null | |
| password | varchar | |
| must_change_password | boolean default false | `true` untuk superadmin hasil seeder; selama `true` semua halaman diarahkan ke pengaturan Password sampai password diganti (lihat 2.1). Kembali `false` setelah ganti password atau reset password lewat email |
| remember_token, timestamps | | |

> Tidak ada kolom role. Role disimpan di `roles` + `role_user`.

**roles**
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| name | varchar unique | `admin`, `superadmin` (sesuai enum `RoleName`) |
| label | varchar | label tampilan, mis. "Admin", "Superadmin" |
| timestamps | | |

> Diisi oleh `RoleSeeder`. Tidak bisa ditambah/diubah/dihapus lewat UI pada fase ini.

**role_user** (pivot)
| Kolom | Tipe | Catatan |
|---|---|---|
| user_id | FK → users | `cascadeOnDelete` |
| role_id | FK → roles | `cascadeOnDelete` |
| assigned_by | FK → users null | superadmin pemberi; null = seeder/console |
| created_at | timestamp | waktu role diberikan |
| | | PK (`user_id`, `role_id`) |

**profiles**
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| user_id | FK → users, unique | |
| photo_path | varchar null | |
| cover_path | varchar null | |
| headline | varchar(150) null | |
| about | text null | |
| city | varchar null | domisili sekarang |
| province | varchar null | |
| gender | enum(`male`,`female`) null | |
| birth_date | date null | tidak ditampilkan ke pengguna lain |
| phone | varchar null | |
| linkedin_url | varchar null | |
| website_url | varchar null | |
| social_links | json null | `{instagram, facebook, x, ...}` |
| skills | json null | array string keahlian |
| show_email | boolean | default false |
| show_phone | boolean | default false |
| show_in_directory | boolean | default true |
| timestamps | | |

**work_experiences**
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| user_id | FK → users | |
| title | varchar | posisi/jabatan |
| company | varchar | perusahaan/instansi |
| employment_type | enum(`full_time`,`part_time`,`contract`,`internship`,`freelance`,`self_employed`) null | |
| location | varchar null | |
| start_date | date | bulan & tahun |
| end_date | date null | null jika `is_current` |
| is_current | boolean | |
| description | text null | |
| timestamps | | |

**educations** (pendidikan lain di luar PNL)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| user_id | FK → users | |
| institution | varchar | |
| degree | varchar null | mis. S1, S2 |
| field_of_study | varchar null | |
| start_year | year null | |
| end_year | year null | |
| timestamps | | |

**majors** (jurusan)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| name | varchar | mis. Teknik Sipil, Teknik Mesin, Teknik Elektro, Teknik Kimia, Tata Niaga, Teknologi Informasi dan Komputer |
| code | varchar null | |
| timestamps | | |

**study_programs** (program studi)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| major_id | FK → majors | |
| name | varchar | |
| level | enum(`d3`,`d4`,`applied_master`) | label UI: D3, D4/Sarjana Terapan, Magister Terapan |
| is_active | boolean | prodi lama tetap ada untuk alumni lama |
| timestamps | | |

> Daftar jurusan & prodi di-seed dari data resmi PNL dan dikelola admin. Nama prodi yang sudah berganti tetap disimpan (non-aktif) karena alumni lama lulus dari prodi tersebut.

**alumni_profiles** (Pendidikan di PNL + status verifikasi)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| user_id | FK → users, unique | |
| nim | varchar null | **opsional**, index (tidak unique) |
| major_id | FK → majors | |
| study_program_id | FK → study_programs | |
| entry_year | year | |
| graduation_year | year | ≥ `entry_year`, ≤ tahun berjalan |
| status | enum(`unverified`,`pending`,`verified`,`rejected`,`revoked`) | default `unverified`, index |
| submitted_at | timestamp null | |
| verified_at | timestamp null | |
| verified_via | enum(`recommendation`,`admin`) null | |
| timestamps | | |

**recommendation_requests**
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| alumni_profile_id | FK → alumni_profiles | pemohon |
| recommender_id | FK → users | alumni terverifikasi, ditemukan dari email yang dimasukkan |
| recommender_email | varchar | email persis yang dimasukkan pemohon (untuk ditampilkan kembali ke pemohon) |
| status | enum(`pending`,`approved`,`skipped`,`expired`,`cancelled`) | |
| responded_at | timestamp null | |
| expires_at | timestamp | default +14 hari |
| timestamps | | |
| | | unique(`alumni_profile_id`, `recommender_id`); index(`recommender_id`, `status`, `expires_at`) untuk bulatan merah |

**settings**
| Kolom | Tipe | Catatan |
|---|---|---|
| key | varchar PK | mis. `alumni.required_recommendations` |
| value | json | |
| updated_by | FK → users null | |
| updated_at | timestamp | |

**audit_logs** (lihat 4.9)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| actor_id | FK → users null | pelaku; null = sistem/console. `nullOnDelete` agar log tetap ada bila akun dihapus |
| action | varchar(64) | mis. `news.updated`, `alumni.admin_verified` (dari enum `AuditAction`) |
| subject_type | varchar(32) null | alias morph map, mis. `news`, `event`, `user`, `alumni_profile`, `setting` |
| subject_id | bigint unsigned null | id subjek; tanpa FK agar log tidak ikut terhapus |
| properties | json null | kecil saja: daftar field yang berubah, `from`/`to` untuk nilai pendek, `note` |
| ip_address | varchar(45) null | IPv4/IPv6 pelaku |
| created_at | timestamp | tanpa `updated_at` (log tidak pernah diubah) |
| | | index(`subject_type`, `subject_id`), index(`actor_id`), index(`action`), index(`created_at`) |

**communities**
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| name | varchar | |
| slug | varchar unique | |
| profile_photo_path | varchar null | foto profil komunitas (rasio 1:1) |
| cover_path | varchar null | gambar sampul (rasio lebar, mis. 3:1) |
| summary | varchar(300) | deskripsi singkat |
| content | longtext | konten profil dari editor rich text (HTML tersanitasi) |
| contact_email, contact_phone | varchar null | |
| social_links | json null | `{instagram, facebook, website, ...}` |
| created_by | FK → users | |
| timestamps, deleted_at | | soft delete |

**news_categories**
| id | name | slug | timestamps |
|---|---|---|---|

**news**
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| title | varchar | |
| slug | varchar unique | |
| excerpt | varchar(300) | |
| content | longtext | HTML tersanitasi |
| cover_path | varchar null | |
| news_category_id | FK null | |
| author_id | FK → users | |
| status | enum(`draft`,`published`) | |
| published_at | timestamp null | index |
| timestamps, deleted_at | | |

**community_posts** (kaitan postingan ↔ komunitas)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| community_id | FK → communities | `cascadeOnDelete` |
| post_id | bigint unsigned | id postingan di tabel sesuai `post_type`; **tanpa** FK karena polimorfik |
| post_type | enum(`news`,`event`) | jenis postingan: `news` → tabel `news`, `event` → tabel `events` |
| | | unique(`community_id`, `post_type`, `post_id`); index(`post_type`, `post_id`) |

Catatan implementasi:
- Nama kolom `post_id` + `post_type` sengaja mengikuti konvensi relasi polimorfik Laravel, sehingga bisa langsung memakai relasi bawaan:
  - `Community::news()` → `morphedByMany(News::class, 'post', 'community_posts')`
  - `News::communities()` → `morphToMany(Community::class, 'post', 'community_posts')`
  - `Community::events()` → `morphedByMany(Event::class, 'post', 'community_posts')`
  - `Event::communities()` → `morphToMany(Community::class, 'post', 'community_posts')`
- Logika bersama (relasi `communities()`, sinkronisasi pilihan komunitas dari form, pembersihan kaitan) diletakkan di trait `HasCommunities` yang dipakai model `News` dan `Event`.
- Nilai `post_type` dipetakan lewat `Relation::enforceMorphMap(['news' => News::class, 'event' => Event::class])` di `AppServiceProvider`, sehingga database menyimpan `news`, bukan nama class PHP. Nilai juga dirujuk lewat enum `CommunityPostType`.
- Karena `post_id` tidak ber-FK, baris kaitan dibersihkan di level aplikasi: saat berita/acara dihapus permanen (`forceDeleting`), kaitannya di `community_posts` ikut dihapus. Saat hanya di-soft delete, kaitan dibiarkan (berita/acara tidak tampil karena query sudah memfilter `deleted_at`).
- **Rencana ke depan** (belum dikerjakan): untuk postingan anggota, tambahkan nilai baru ke enum (mis. `ALTER ... enum('news','event','member_post')`) dan tabel postingan baru (mis. `member_posts`), lalu daftarkan ke morph map. Fitur keanggotaan komunitas (mis. tabel `community_members`) juga dibuat terpisah saat itu.

**events**
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| title, slug | varchar | slug unique |
| description | longtext | |
| cover_path | varchar null | |
| starts_at, ends_at | datetime | index `starts_at` |
| location_type | enum(`offline`,`online`,`hybrid`) | |
| location_name | varchar null | |
| location_address | text null | |
| online_url | varchar null | |
| registration_url | varchar null | |
| status | enum(`draft`,`published`) | |
| created_by | FK → users | |
| timestamps, deleted_at | | |

**job_vacancies**
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| title, slug | varchar | slug unique |
| company_name | varchar | |
| company_logo_path | varchar null | |
| location | varchar | |
| employment_type | enum(`full_time`,`part_time`,`contract`,`internship`,`freelance`) | |
| work_arrangement | enum(`onsite`,`remote`,`hybrid`) | |
| salary_min, salary_max | unsigned int null | |
| description | longtext | |
| apply_url | varchar null | |
| apply_email | varchar null | salah satu `apply_url`/`apply_email` wajib |
| deadline | date null | |
| status | enum(`draft`,`published`,`closed`) | |
| created_by | FK → users | admin pembuat |
| timestamps, deleted_at | | |

Tabel bawaan Laravel: `password_reset_tokens`, `sessions`, `jobs`, `failed_jobs`, `cache`.

---

## 6. Halaman & Route

Semua URL dan nama route dalam Bahasa Inggris. Teks yang tampil di halaman tetap Bahasa Indonesia.

### 6.1 Publik

| URL | Nama route | Halaman |
|---|---|---|
| `/` | `home` | Beranda: hero, berita terbaru, acara terdekat, lowongan terbaru, komunitas, statistik jumlah alumni |
| `/news` · `/news/{slug}` | `news.index` · `news.show` | Daftar & detail berita |
| `/events` · `/events/{slug}` | `events.index` · `events.show` | Daftar & detail acara |
| `/communities` · `/communities/{slug}` | `communities.index` · `communities.show` | Daftar & detail komunitas (profil + berita komunitas) |
| `/jobs` · `/jobs/{slug}` | `jobs.index` · `jobs.show` | Daftar & detail lowongan |
| `/about` | `about` | Tentang IKAPNL (statis/opsional) |
| `/login` · `/register` · `/forgot-password` | bawaan starter kit | Autentikasi |

### 6.2 Pengguna login (middleware `auth` + `verified`)

| URL | Nama route | Halaman |
|---|---|---|
| `/profile` | `profile.show` | **Profil Saya — halaman utama pengguna** (tujuan redirect setelah login/registrasi/verifikasi email): profil (edit per bagian via modal), kartu status verifikasi & modal **Ajukan Verifikasi**, permintaan rekomendasi yang menunggu, kelengkapan profil, acara & lowongan terbaru |
| `/recommendations` | `recommendations.index` | (Alumni) daftar permintaan rekomendasi masuk: Rekomendasikan / Lewati |
| `/settings/account` · `/settings/password` · `/settings/privacy` | `settings.*` | Pengaturan akun, password, visibilitas kontak & direktori |

### 6.3 Alumni terverifikasi (middleware `auth` + `verified` + `verified.alumni`)

| URL | Nama route | Halaman |
|---|---|---|
| `/alumni` | `alumni.index` | Direktori alumni |
| `/alumni/{username}` | `alumni.show` | Halaman profil alumni |

> Pengecualian: `/alumni/{username}` juga dapat dibuka oleh perekomendasi untuk profil pemohon selama permintaan rekomendasi aktif (dicek lewat policy, bukan middleware). Tamu dan pengguna belum terverifikasi yang membuka `/alumni` melihat halaman ajakan (lihat 4.6).

### 6.4 Admin (`/admin`, middleware `auth` + `verified` + `admin`, prefix nama route `admin.`)

| URL | Fungsi |
|---|---|
| `/admin` | Dashboard: jumlah alumni, pengajuan menunggu, konten terbaru |
| `/admin/news` | CRUD berita (pilih kategori & beberapa komunitas) |
| `/admin/news-categories` | CRUD kategori berita |
| `/admin/events` | CRUD acara (pilih beberapa komunitas) |
| `/admin/communities` | CRUD komunitas |
| `/admin/jobs` | CRUD lowongan |
| `/admin/alumni-applications` | Daftar pengajuan `pending`, detail riwayat rekomendasi, verifikasi/tolak manual |
| `/admin/users` | Daftar pengguna & detail profil, verifikasi alumni manual, cabut status alumni (tanpa ubah role) |
| `/admin/majors` · `/admin/study-programs` | Master data jurusan & program studi |
| `/admin/settings` | Pengaturan sistem (jumlah rekomendasi yang dibutuhkan) |
| `/admin/admins` | **Khusus superadmin** (middleware `superadmin`): daftar admin, tambah admin via email, cabut admin |
| `/admin/audit-logs` | **Khusus superadmin**: audit trail, hanya-baca, dengan filter & detail |

### 6.5 Endpoint pendukung

| Method & URL | Fungsi |
|---|---|
| `PUT /profile/{section}` | Simpan satu bagian profil; `section` ∈ `header`, `about`, `pnl-education`, `skills`, `contact` |
| `POST /profile/experiences` · `PUT/DELETE /profile/experiences/{experience}` | CRUD pengalaman kerja |
| `POST /profile/educations` · `PUT/DELETE /profile/educations/{education}` | CRUD pendidikan lain |
| `POST /alumni-verification/check-email` | Cek satu email: jika valid mengembalikan pratinjau `{photo_url, name, email, major, study_program, entry_year}`, jika tidak valid mengembalikan alasannya (auth, rate limited) |
| `POST /alumni-verification` | Kirim pengajuan dengan N–5 `recommender_emails` |
| `POST /alumni-verification/recommenders` | Tambah/ganti perekomendasi dengan email baru |
| `POST /recommendations/{recommendationRequest}/approve` · `.../skip` | Respons perekomendasi |
| `GET /api/study-programs?major_id=` | Daftar prodi per jurusan |
| `POST /admin/uploads/images` | Upload gambar dari editor TipTap |

---

## 7. Struktur Kode

```
app/
  Enums/                 RoleName, CommunityPostType, AuditAction, AlumniStatus, RecommendationStatus, PublishStatus,
                         EmploymentType, WorkArrangement, LocationType, StudyLevel
  Http/
    Controllers/         HomeController, NewsController, EventController, CommunityController,
                         JobVacancyController, AlumniDirectoryController
    Controllers/Account/ ProfileController, WorkExperienceController, EducationController,
                         AlumniVerificationController, RecommendationController
    Controllers/Admin/   NewsController, NewsCategoryController, EventController, CommunityController,
                         JobVacancyController, AlumniApplicationController, UserController,
                         MajorController, StudyProgramController, SettingController, AdminController
    Middleware/          EnsureUserIsAdmin, EnsureUserIsSuperAdmin, EnsureUserIsVerifiedAlumni
    Requests/            Form Request per aksi (validasi)
    Resources/           ProfileResource (memfilter field sesuai hak akses viewer)
  Models/
  Policies/
  Services/
    AlumniVerificationService.php   submit, checkEmail, addRecommenders, approve, skip, evaluate,
                                    reevaluatePending, adminVerify, adminReject, revoke
    AdminManagementService.php      grantAdminByEmail, revokeAdmin
    SettingService.php              get, set (dengan cache & audit log)
    AuditLogger.php                 log(action, subject, properties) — satu-satunya pintu penulisan audit_logs
  Jobs/                  ReevaluatePendingAlumniApplications
  Console/Commands/      ExpireRecommendationRequests, CloseExpiredJobVacancies, MakeSuperAdmin
                         (+ `model:prune` terjadwal harian untuk AuditLog)
database/seeders/        RoleSeeder, SuperAdminSeeder, MajorSeeder, StudyProgramSeeder, SettingSeeder
lang/
  id/                    validation.php, auth.php, passwords.php, pagination.php, ...
  id.json                teks UI (dipakai backend & frontend)
resources/js/
  layouts/               SiteLayout (publik & pengguna: SiteNavbar + SiteFooter),
                         SettingsLayout (di dalam SiteLayout), AdminLayout (shadcn)
  pages/                 public/*, account/*, alumni/*  → hanya komponen site/
                         admin/*                         → komponen ui/ & admin/
  components/
    site/                pustaka komponen khas situs (lihat 3.4) — tanpa shadcn
    ui/                  komponen shadcn (hasil `npx shadcn add ...`) — khusus admin panel
    admin/               AdminSidebar, AdminHeader, DataTable, DataTableToolbar, DataTablePagination,
                         DataTableRowActions, StatusBadge, ConfirmDialog, MultiSelectCombobox,
                         DateTimePicker, StatCard
    profile/             ProfileHeader, AboutSection, PnlEducationSection, ExperienceSection,
                         EducationSection, SkillsSection, ContactSection, *EditModal,
                         ProfileCompleteness, PrivacySummary, ViewAsToggle,
                         PendingRecommendationsPreview, UpcomingEventsWidget, LatestJobsWidget
    alumni/              VerificationBanner, RecommenderEmailModal, RecommenderEmailChip,
                         RecommenderPreviewCard, RecommendationRequestCard, VerifiedAlumniBadge
    RichTextEditor (admin, toolbar shadcn), ...
  types/
```

Logika verifikasi dipusatkan di `AlumniVerificationService` dan dijalankan dalam transaksi DB (dengan `lockForUpdate` pada pengajuan) agar evaluasi ambang batas tidak bermasalah ketika beberapa perekomendasi merespons bersamaan.

---

## 8. Keamanan & Privasi

- Sanitasi HTML rich text di server; tampilkan di React via `dangerouslySetInnerHTML` hanya untuk konten yang sudah tersanitasi.
- Validasi upload: tipe (jpg/png/webp), ukuran maks (mis. 2 MB foto profil, 4 MB sampul).
- Data profil hanya dikirim sebagai props Inertia sesuai hak akses viewer (via `ProfileResource`) — jangan mengirim data lalu menyembunyikannya di frontend. NIM & tanggal lahir tidak pernah dikirim ke selain pemilik/admin (kecuali NIM ditampilkan ke perekomendasi saat ada permintaan aktif).
- Direktori dan profil alumni tidak bisa diakses tamu maupun pengguna belum terverifikasi; halaman tersebut diberi `noindex` agar tidak diindeks mesin pencari.
- Pengecekan email perekomendasi hanya mengembalikan pratinjau minimal (foto, nama, jurusan, prodi, angkatan), hanya untuk pengguna yang memenuhi syarat pengajuan, dan dibatasi rate limit; pengguna yang mencapai batas tercatat di audit trail.
- Audit trail tidak menyimpan isi konten maupun data pribadi selain id pelaku/subjek dan alamat IP pelaku.
- Pemohon tidak pernah tahu apakah perekomendasi memilih "Lewati" atau sekadar kedaluwarsa.
- Rate limiting pada login, registrasi, cek email, dan pengajuan verifikasi.
- CSRF bawaan Laravel/Inertia.

---

## 9. Pengujian

- **Feature test (Pest/PHPUnit)** dengan prioritas pada alur verifikasi alumni:
  - tidak bisa mengajukan jika Pendidikan di PNL belum lengkap; NIM kosong tetap boleh;
  - cek email: valid hanya untuk alumni terverifikasi; email sendiri, duplikat, pengguna belum terverifikasi, dan email tak terdaftar ditolak; pratinjau hanya berisi field yang diizinkan (tanpa kontak/domisili/pekerjaan); hanya bisa dipakai pengguna yang memenuhi syarat; rate limit berlaku;
  - verifikasi manual admin membatalkan permintaan rekomendasi yang masih `pending`;
  - jumlah email N–5 dengan N = `max(3, ambang batas)`;
  - terverifikasi otomatis saat rekomendasi mencapai ambang batas;
  - "Lewati" & kedaluwarsa tidak dihitung, tampil sama di sisi pemohon, dan bisa diganti;
  - batas jumlah permintaan per pengajuan;
  - mengubah ambang batas di pengaturan mengevaluasi ulang pengajuan `pending`;
  - verifikasi/tolak manual admin dan pencabutan status.
- Profil: CRUD tiap bagian, pengalaman kerja & pendidikan lain; profil pengguna belum terverifikasi tidak muncul di direktori dan hanya bisa dibuka pemilik, admin, dan perekomendasi aktif.
- Direktori: tamu dan pengguna belum terverifikasi tidak bisa mengakses `/alumni` maupun `/alumni/{username}`; `show_email` / `show_phone` / `show_in_directory` dihormati.
- Berita: satu berita dengan beberapa komunitas tampil di setiap halaman komunitas terkait; `community_posts` tersimpan dengan `post_type = 'news'`; tidak bisa mengaitkan berita yang sama dua kali ke komunitas yang sama; berita tetap ada saat komunitas dihapus; kaitan terhapus saat berita dihapus permanen.
- Acara: perilaku yang sama dengan berita untuk kaitan komunitas (`post_type = 'event'`); halaman komunitas menampilkan acara terkait di tab Acara dengan urutan akan datang → sudah lewat; acara dan berita dengan `post_id` yang sama tidak tertukar (dibedakan `post_type`).
- Feature test CRUD admin & otorisasi (non-admin tidak bisa mengakses `/admin`).
- Role: pengguna baru tidak memiliki baris di `role_user`; `isAdmin()` bernilai true untuk admin maupun superadmin; mencabut admin hanya menghapus baris role tersebut.
- Audit trail: aksi penting tercatat dengan pelaku, subjek, dan field yang berubah (tanpa isi konten); edit profil pengguna & cek email biasa **tidak** tercatat; `email_check_throttled` tercatat saat rate limit tercapai; log > `retention_days` terhapus oleh `model:prune`; `/admin/audit-logs` hanya bisa diakses superadmin dan tidak ada aksi ubah/hapus.
- Pengelolaan admin: superadmin bisa menambah admin via email (gagal jika email belum terdaftar/belum diverifikasi), mencabut admin; admin biasa tidak bisa mengakses `/admin/admins`; role superadmin tidak bisa diubah lewat UI; admin tanpa status alumni tetap bisa mengakses admin panel.
- Bahasa: pesan validasi & teks UI tampil dalam Bahasa Indonesia.
- Bulatan merah: `has_pending_recommendations` true hanya jika ada permintaan `pending` yang belum kedaluwarsa; menjadi false setelah semua direspons (Rekomendasikan/Lewati) atau kedaluwarsa; tidak muncul untuk pengguna yang bukan perekomendasi.
- Tidak ada email yang terkirim selain email verifikasi akun dan reset password (`Mail::fake()` / `Notification::fake()` memastikan tidak ada email lain).
- Responsif: alur utama diuji di viewport ponsel (360px) dan desktop (1280px), lihat 3.7.

---

## 10. Tahapan Pengerjaan

| Fase | Cakupan |
|---|---|
| **1. Fondasi** | Setup starter kit, token warna & tema shadcn, locale `id` & setup terjemahan, auth, tabel `roles` & `role_user`, seeder role & superadmin, halaman kelola admin, halaman pengaturan, audit trail (`audit_logs`, `AuditLogger`, halaman `/admin/audit-logs`, prune terjadwal), hapus fitur dark mode bawaan starter kit, pustaka komponen `site/` + SiteLayout (navbar dengan bulatan merah, footer) + halaman pengaturan akun versi komponen sendiri, AdminLayout shadcn (Sidebar, header, DataTable & komponen admin bersama), master data jurusan & prodi |
| **2. Konten** | Berita + kategori, `community_posts` + trait `HasCommunities` (berita & acara multi-komunitas), Komunitas, Acara, Lowongan (CRUD admin + halaman publik), editor & upload gambar |
| **3. Profil Saya** | Halaman `/profile` sebagai halaman utama pengguna (redirect setelah login), profil ala LinkedIn (dengan mode "Lihat sebagai alumni lain"): header, tentang, pendidikan di PNL, pengalaman kerja, pendidikan lain, keahlian, kontak, pengaturan privasi |
| **4. Verifikasi Alumni** | Banner & modal input email perekomendasi, cek email dengan chip & kartu pratinjau, halaman permintaan rekomendasi, bulatan merah di navigasi, kedaluwarsa, evaluasi ulang saat ambang batas berubah, verifikasi manual admin |
| **5. Direktori & Beranda** | Direktori alumni (khusus alumni) dengan filter & privasi, halaman profil alumni, beranda, SEO dasar |
| **6. Penyempurnaan** | Scheduled commands, pengujian menyeluruh (termasuk uji responsif di 360/768/1024/1280px dan perangkat nyata), deployment |

---

## 11. Pertanyaan Terbuka

Belum ada pertanyaan terbuka.
