# Keanggotaan & Admin Komunitas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Alumni terverifikasi dapat bergabung ke komunitas, dan admin komunitas mengelola anggota, profil, berita, dan acara komunitasnya langsung dari halaman komunitas.

**Architecture:** Tabel `community_members` (peran `member`/`admin`, status `active`/`pending`) menjadi sumber peran per komunitas; `CommunityPolicy` memutuskan akses di backend. Halaman `communities.show` mendapat tab Anggota dan Pengaturan, serta tombol buat/sunting/hapus di tab Berita & Acara. Asal berita/acara di komunitas ditandai kolom `community_posts.origin` (`community`/`site`); `news` dan `events` tidak berubah.

**Tech Stack:** Laravel 13, Inertia 3, React 19 + TypeScript, MySQL 8, Pest 4, Wayfinder, `laravel-react-i18n`.

**Spec:** `docs/superpowers/specs/2026-11-05-community-admin-design.md`

## Global Constraints

- Kode, nama file, route, kolom, enum: bahasa Inggris. Teks tampil: bahasa Indonesia lewat `lang/id.json`, `lang/id/enums.php`, `t()` di React; tidak ada teks Indonesia hardcode di komponen.
- Tidak ada `dark:`; warna hanya lewat token; UI situs memakai `components/site` (bukan shadcn); responsif mulai 360px, area sentuh ≥ 44px, modal layar penuh di ponsel.
- Tidak ada audit log dan tidak ada notifikasi.
- Perubahan skema hanya lewat migration baru yang aman untuk data lama (kolom nullable atau punya default); `down()` hanya membatalkan migration itu; jangan jalankan `migrate:fresh`/`rollback` di database `ikapnl`.
- HTML rich text disanitasi lewat `App\Support\RichText`.
- Peran komunitas tidak masuk `roles`/`role_user`. Admin situs **tidak** mendapat alat inline di halaman komunitas (ia memakai admin panel).
- Setiap fitur punya feature test Pest (`php artisan test`); `docs/DESIGN.md` diperbarui di perubahan yang sama (Task 7).
- Label peran komunitas: "Admin" (ditulis "Admin Komunitas" hanya di tempat yang ambigu dengan admin situs).

## Review Focus

Input yang tidak disebut spec tetapi paling mungkin menggigit; tiap baris dipaku tes di task pemiliknya.

1. Komunitas yang di-soft-delete atau slug tak dikenal: semua route baru mengembalikan 404 (Task 2–6).
2. Admin komunitas A memanggil route komunitas B, atau menyunting berita milik komunitas B / admin situs lewat route komunitas A: 404 (Task 5).
3. Baris `role = admin` tetapi `status = pending` tidak memberi hak admin; pencarian penambah admin hanya mengembalikan anggota `active` (Task 4).
4. Klik ganda "Gabung" / kirim ganda: idempoten (tanpa error unik, tanpa baris ganda); pengguna yang belum terverifikasi atau belum login ditolak (Task 2).
5. Draf atau berita berstatus terbit tapi `published_at` di masa depan hanya terlihat oleh admin komunitas itu dan tidak dihitung di badge tab publik (Task 5).
6. Admin komunitas yang menghapus atau melepas kaitan konten admin situs: hapus ditolak (404), lepas kaitan berhasil dan konten tetap ada di komunitas lain (Task 5).

---

## File Structure

| File | Tanggung jawab |
|---|---|
| `database/migrations/2026_11_05_130000_create_community_members_table.php` (baru) | Tabel `community_members` |
| `database/migrations/2026_11_05_130100_add_join_mode_to_communities_table.php` (baru) | `communities.join_mode` default `open` |
| `database/migrations/2026_11_05_130200_add_origin_to_community_posts_table.php` (baru) | `community_posts.origin` enum `community`/`site` default `site` |
| `app/Enums/CommunityPostOrigin.php` (baru) | Enum asal postingan |
| `app/Enums/CommunityMemberRole.php`, `CommunityMemberStatus.php`, `CommunityJoinMode.php` (baru) | Enum + `label()` |
| `app/Models/CommunityMember.php`, `database/factories/CommunityMemberFactory.php` (baru) | Model keanggotaan |
| `app/Models/Community.php` (ubah) | Relasi & helper keanggotaan |
| `app/Policies/CommunityPolicy.php` (baru) | Semua keputusan akses komunitas |
| `app/Services/CommunityMembershipService.php` (baru) | Gabung/keluar/setujui/tolak/ubah peran/keluarkan |
| `app/Http/Controllers/CommunityMembershipController.php` (baru) | Gabung, keluar, batal |
| `app/Http/Controllers/Community/SettingsController.php`, `PostController.php` (baru) | Pengaturan; berita & acara oleh admin komunitas |
| `app/Http/Controllers/CommunityController.php` (ubah) | Tab `members`, `settings`; props keanggotaan |
| `app/Http/Controllers/Admin/CommunityMemberController.php` (baru) | Peran anggota dari admin panel |
| `resources/js/pages/public/communities/show.tsx` (ubah) + `resources/js/components/community/*` (baru) | Tab & komponen UI komunitas |

Rute baru ada di `routes/web.php` (grup `auth`+`verified`) dan `routes/admin.php`.

---

### Task 1: Skema, enum, model, policy

**Files:**
- Create: tiga migration di atas; `app/Enums/CommunityMemberRole.php`, `CommunityMemberStatus.php`, `CommunityJoinMode.php`; `app/Models/CommunityMember.php`; `database/factories/CommunityMemberFactory.php`; `app/Policies/CommunityPolicy.php`
- Modify: `app/Models/Community.php`, `app/Models/Concerns/HasCommunities.php` (relasi `communities()` memuat pivot `origin` lewat `withPivot('origin')`; tambah `linkToCommunity(Community $c, CommunityPostOrigin $origin): void` dan `originIn(Community $c): ?CommunityPostOrigin`; `syncCommunities` memakai `syncWithoutDetaching`-aman: kaitan baru `site`, kaitan lama tidak diubah `origin`-nya), `app/Enums/CommunityPostOrigin.php` (baru), `app/Providers/AppServiceProvider.php` (daftarkan `Gate::policy(Community::class, CommunityPolicy::class)`), `lang/id/enums.php`, `lang/id.json`
- Test: `tests/Feature/Community/MembershipModelTest.php`, `tests/Feature/Community/CommunityPolicyTest.php`

**Interfaces:**
- Produces:
  - Enum `CommunityMemberRole: string { Member='member'; Admin='admin' }`, `CommunityMemberStatus { Pending='pending'; Active='active' }`, `CommunityJoinMode { Open='open'; Approval='approval' }`, masing-masing dengan `label(): string`.
  - `CommunityMember` (kolom `community_id`, `user_id`, `role`, `status`, timestamps; unik `[community_id, user_id]`; FK `community_id` dan `user_id` memakai `cascadeOnDelete()` karena baris sepenuhnya milik induknya; komunitas hanya di-soft-delete sehingga baris tetap ada). Scope `active()`, `pending()`, `admins()`.
  - `Community::members(): HasMany`, `Community::memberships()` tidak diperlukan; `Community::membershipOf(?User $user): ?CommunityMember`; `Community::isAdminedBy(?User $user): bool` (true hanya bila `role=admin` **dan** `status=active`); `Community::$join_mode` di-cast ke `CommunityJoinMode`, ditambahkan ke `#[Fillable]`.
  - Enum `CommunityPostOrigin: string { Community='community'; Site='site' }`.
  - `HasCommunities::linkToCommunity(Community $c, CommunityPostOrigin $origin): void`, `HasCommunities::originIn(Community $c): ?CommunityPostOrigin` (null bila tidak terkait).
  - `CommunityPolicy` method: `join(User $u, Community $c): bool` (alumni terverifikasi, belum punya baris), `leave(User $u, Community $c): bool` (punya baris), `manage(User $u, Community $c): bool` (= `isAdminedBy`), `managePost(User $u, Community $c, News|Event $post): bool` (= `manage` **dan** `$post->originIn($c) === Community`), `unlinkPost(User $u, Community $c, News|Event $post): bool` (= `manage` **dan** `$post->originIn($c) === Site`), `removeMember(User $u, Community $c, CommunityMember $m): bool` (= `manage` dan `$m->community_id === $c->id`).

- [ ] **Step 1: Write failing tests**
  `MembershipModelTest`: `it('treats only active admins as community admins')` (kasus admin+active → true, admin+pending → false, member+active → false, null → false); `it('defaults join_mode to open for existing rows')`; `it('rejects a duplicate membership row')` (unique).
  `CommunityPolicyTest`: `it('lets only verified alumni without a row join')`, `it('lets a member leave')`, `it('limits managePost to posts with community origin in that community')`, `it('lets admins unlink site-origin posts but not community-origin posts')`, `it('keeps origin when the admin panel resyncs communities')` (kaitan `community` tetap `community` setelah `syncCommunities` dengan id yang sama; kaitan baru `site`).
- [ ] **Step 2: Run** `php artisan test tests/Feature/Community` → FAIL (kelas tidak ada).
- [ ] **Step 3: Implement** migration (kolom baru punya default; `origin` default `site` sehingga kaitan lama menjadi `site`), enum, model, factory (state `admin()`, `pending()`), relasi, policy, daftar Gate, label enum di `lang/id/enums.php`.
- [ ] **Step 4: Run** `php artisan test tests/Feature/Community && vendor/bin/phpstan analyse` → PASS.
- [ ] **Step 5: Commit** `feat: community members schema, enums and policy`

---

### Task 2: Gabung, keluar, batal + tombol di kepala halaman

**Files:**
- Create: `app/Services/CommunityMembershipService.php`, `app/Http/Controllers/CommunityMembershipController.php`, `resources/js/components/community/join-button.tsx`
- Modify: `routes/web.php`, `app/Http/Controllers/CommunityController.php` (prop `membership`), `resources/js/pages/public/communities/show.tsx`, `lang/id.json`
- Test: `tests/Feature/Community/JoinLeaveTest.php`

**Interfaces:**
- Consumes: Task 1 (`CommunityPolicy::join/leave`, model, enums).
- Produces:
  - `CommunityMembershipService::join(Community $c, User $u): CommunityMember` (mode `open` → `active`; `approval` → `pending`; idempoten: kembalikan baris yang ada), `::leave(Community $c, User $u): void` (hapus baris termasuk saat `pending`).
  - Rute (grup `auth`+`verified`): `POST communities/{community:slug}/join` → `communities.join`; `DELETE communities/{community:slug}/membership` → `communities.leave`.
  - Prop Inertia `community.show`: `membership: null | {status: 'active'|'pending', role: 'member'|'admin'}` dan `can: {join: bool, manage: bool}` — selalu dikirim (nilai `null`/`false` bila tidak berlaku).

- [ ] **Step 1: Write failing tests** (`JoinLeaveTest`):
  `it('joins an open community as active member')`, `it('creates a pending row in approval mode')`, `it('is idempotent on repeated join')` (dua POST → satu baris), `it('forbids unverified users and redirects guests')`, `it('lets pending applicants cancel and members leave')`, `it('404s for deleted communities')`, `it('keeps membership when alumni verification is revoked')`, `it('sends membership and can props, null for guests')`.
- [ ] **Step 2: Run** `php artisan test tests/Feature/Community/JoinLeaveTest.php` → FAIL.
- [ ] **Step 3: Implement** service (transaksi + tangkap pelanggaran unik atau `firstOrCreate`), controller (`authorize` via policy; redirect `back()` dengan flash), rute, prop di `show`, `JoinButton` (varian Gabung/Ajukan gabung/Menunggu persetujuan + batal/Keluar; modal konfirmasi `components/site/confirm-modal` untuk Keluar), tempatkan di kepala halaman dekat nama. Tombol kuning hanya satu per area.
- [ ] **Step 4: Run** tes di atas + `npm run types` → PASS.
- [ ] **Step 5: Commit** `feat: join, leave and cancel community membership`

---

### Task 3: Tab Anggota (daftar + Keluarkan)

**Files:**
- Create: `resources/js/components/community/member-list.tsx`
- Modify: `app/Http/Controllers/CommunityController.php` (`TABS`, prop `members`, `counts.members`), `app/Services/CommunityMembershipService.php`, `routes/web.php`, `app/Http/Controllers/CommunityMembershipController.php`, `resources/js/pages/public/communities/show.tsx`, `lang/id.json`
- Test: `tests/Feature/Community/MembersTabTest.php`

**Interfaces:**
- Consumes: Task 1–2.
- Produces: `CommunityController::TABS = ['profile','news','events','members','settings']` (`settings` ditangani Task 4: tab di luar akses admin jatuh ke `profile`); prop `members: Paginated<{id:int, name:string, username:string, profile_photo_url:string|null}>` (`pageName: 'members_page'`; `id` = id baris `community_members`) dan `counts.members: int`. `CommunityMembershipService::remove(CommunityMember $m): void` (hapus baris). Rute `DELETE communities/{community:slug}/members/{member}` → `communities.members.destroy` (grup `auth`+`verified`, `scopeBindings`, policy `removeMember`, gagal → 404).

- [ ] **Step 1: Write failing tests** (`MembersTabTest`): `it('lists only active members newest first')`; `it('omits pending rows and soft-deleted users')`; `it('omits members whose profile the viewer may not see')` — pakai `Gate::forUser($viewer)->allows('view', $user)` dari `ProfilePolicy::view`; `it('counts all active members regardless of hidden profiles')`; `it('sends only name, username and photo')` (tanpa email/data profil lain); `it('is visible to guests')`; `it('shows every active member to the community admin, ignoring profile privacy')`; `it('lets the community admin remove a member who can then rejoin')`; `it('lets an admin remove themselves')`; `it('404s removal for non-admins and for rows of another community')`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** query anggota `active` urut `community_members.created_at desc, id desc`, saring dengan `ProfilePolicy::view`, kirim data minimal; `MemberList` (kartu avatar + nama, tautan ke `alumni.show` hanya bila profil boleh dilihat — cukup kirim `username`); badge jumlah di tab; `EmptyState` bila kosong. Tanpa pembedaan admin. Untuk admin komunitas: semua anggota `active` (tanpa saringan privasi, hanya nama/foto/username) dan tombol **Keluarkan** dengan `confirm-modal`; pengunjung lain tidak melihat tombol.
- [ ] **Step 4: Run** tes + `npm run types && npm run lint` → PASS.
- [ ] **Step 5: Commit** `feat: community members tab`

---

### Task 4: Tab Pengaturan — profil, mode gabung, permintaan, admin

**Files:**
- Create: `app/Http/Controllers/Community/SettingsController.php`, `app/Http/Requests/Community/ProfileRequest.php`, `resources/js/components/community/settings-panel.tsx` (+ bagian: `profile-form.tsx`, `join-mode-form.tsx`, `requests-list.tsx`, `admins-manager.tsx`)
- Modify: `routes/web.php`, `CommunityController.php` (prop `manage` hanya untuk admin), `app/Services/CommunityMembershipService.php`, `show.tsx`, `lang/id.json`
- Test: `tests/Feature/Community/SettingsTest.php`

**Interfaces:**
- Consumes: Task 1 (`manage`), Task 2 (service).
- Produces (service): `approve(CommunityMember $m): void` (pending→active), `reject(CommunityMember $m): void` (hapus), `setRole(CommunityMember $m, CommunityMemberRole $role): void` (hanya baris `active`), 
- Produces (rute, semua `{community:slug}` dengan `scopeBindings`, `can:manage,community` → 404 bila gagal; gunakan `abort(404)` bukan 403): `PUT communities/{community}/settings/profile` → `communities.settings.profile`; `PUT .../settings/join-mode` → `communities.settings.join-mode`; `POST .../members/{member}/approve` → `communities.members.approve`; `DELETE .../members/{member}/reject` → `communities.members.reject`; `POST .../admins` body `{member_id:int}` → `communities.admins.store`; `DELETE .../admins/{member}` → `communities.admins.destroy` (turunkan ke `member`, bukan hapus); `GET .../members/search?q=` → `communities.members.search` (JSON `[{id, name, username, profile_photo_url}]`, hanya `active` non-admin, maks. 10).
- `ProfileRequest` field: `summary` (maks. 300), `content` (disanitasi `RichText`), `contact_email`, `contact_phone`, `social_links` (jaringan seperti `CommunityRequest::SOCIAL_NETWORKS`), `profile_photo`, `cover`, `remove_profile_photo`, `remove_cover`. **Tidak** menerima `name`, `slug`, `community_category_id`.
- Prop `manage: null | {requests: [...], admins: [...], join_mode: 'open'|'approval'}`.

- [ ] **Step 1: Write failing tests** (`SettingsTest`): `it('shows the settings tab only to admins of that community')` (anggota biasa, admin komunitas lain, tamu → tab jatuh ke profile dan `manage` null); `it('updates profile fields and ignores name, slug and category')`; `it('sanitizes profile content')`; `it('switches join mode and leaves pending rows pending')`; `it('approves and rejects requests')`; `it('promotes and demotes via admins endpoints')`; `it('search returns only active non-admin members')`; `it('refuses to promote a pending row')` (422/404, tetap `member`); `it('lets an admin demote or remove themselves, including the last admin')`; `it('404s every action for non-admins and for rows of another community')`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** controller & request (gambar via `ImageUploadService` dengan preset `Community*` yang sudah dipakai `Admin\CommunityController`; hapus file lama setelah simpan), prop `manage`, panel UI empat bagian di tab Pengaturan (gaya situs; modal konfirmasi untuk Keluarkan & Cabut admin; pencarian penambah admin memakai `components/site/combobox`).
- [ ] **Step 4: Run** `php artisan test tests/Feature/Community && npm run types && npm run lint` → PASS.
- [ ] **Step 5: Commit** `feat: community settings tab for admins`

---

### Task 5: Berita & acara oleh admin komunitas

**Files:**
- Create: `app/Http/Controllers/Community/PostController.php`, `app/Http/Requests/Community/NewsRequest.php` (extends `App\Http\Requests\Admin\NewsRequest`; `authorize()` memakai policy; `rules()` membuang `slug` dan `community_ids`), `app/Http/Requests/Community/EventRequest.php` (idem), `resources/js/pages/public/communities/post-form.tsx`, `resources/js/components/community/post-actions.tsx`
- Modify: `routes/web.php`, `CommunityController.php` (daftar berita/acara menyertakan draf & jadwal masa depan untuk admin; prop `can.manage`; per kartu `can_edit`, `can_unlink`, `is_draft`), `resources/js/components/site/news-card.tsx` & `event-card.tsx` (slot menu aksi opsional + penanda "Draf"), `show.tsx`, `lang/id.json`
- Test: `tests/Feature/Community/PostsTest.php`

**Interfaces:**
- Consumes: Task 1 (`managePost`, `unlinkPost`, `linkToCommunity`, `originIn`), `HasCommunities::syncCommunities`, `Admin\NewsRequest::newsData()`, `Admin\EventRequest` (data event).
- Produces rute (grup `auth`+`verified`, `{community:slug}`, `scopeBindings`): `GET communities/{community}/news/create` → `communities.news.create`; `POST communities/{community}/news` → `communities.news.store`; `GET communities/{community}/news/{news:slug}/edit` → `communities.news.edit`; `PUT communities/{community}/news/{news:slug}` → `communities.news.update`; `DELETE ... {news:slug}` → `communities.news.destroy`; `DELETE communities/{community}/news/{news:slug}/link` → `communities.news.unlink`. Pola yang sama untuk `events` (`communities.events.*`).
- Perilaku: `store` menyimpan dengan `author_id`/`created_by` = admin, lalu `linkToCommunity($community, CommunityPostOrigin::Community)`; `update`/`destroy` memakai `managePost` (selain itu `abort(404)`); `unlink` memakai `unlinkPost` dan hanya `detach` baris `community_posts` komunitas itu.
- `origin` tidak ada di request → tidak dapat diubah. Form admin panel tidak berubah.

- [ ] **Step 1: Write failing tests** (`PostsTest`): `it('creates news with community origin linked only to that community')`; `it('ignores slug and community_ids sent by the client')`; `it('sanitizes news content')`; `it('creates events with the same rules')`; `it('updates and deletes only community-origin posts of that community')` — berita ber-`origin` `site` dan berita komunitas lain → 404; `it('unlinks site-admin news without deleting it')` (tetap tertaut ke komunitas B); `it('refuses to unlink own news')`; `it('shows drafts and future-dated posts only to the community admin')`; `it('keeps tab badge counts public-only')`; `it('forbids members, other communities admins and guests')`; `it('leaves the admin-panel news form unchanged')` (admin situs update berita komunitas lewat admin panel, `origin` kaitan tetap `community`).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** controller (cover via `ImageUploadService` seperti `Admin\NewsController`), query tab untuk admin (`withoutGlobalScope` tidak ada; gunakan `when($canManage, … )` yang mengganti `published()` dengan "terkait ke komunitas"), kartu dengan menu `Sunting` / `Hapus` / `Lepas kaitan` (modal konfirmasi), halaman form (modal layar penuh di ponsel) memakai `rich-text-editor` situs bila ada; jika editor hanya ada di `components/admin`, buat pembungkus di `components/community` tanpa meng-import shadcn dari halaman situs (aturan oxlint `no-restricted-imports`).
- [ ] **Step 4: Run** `php artisan test tests/Feature/Community tests/Feature/Content && npm run types && npm run lint` → PASS.
- [ ] **Step 5: Commit** `feat: community admins manage their own news and events`

---

### Task 6: Admin panel — peran anggota

**Files:**
- Create: `app/Http/Controllers/Admin/CommunityMemberController.php`, bagian UI di `resources/js/pages/admin/communities/form.tsx` (ubah)
- Modify: `routes/admin.php`, `app/Http/Controllers/Admin/CommunityController.php` (prop `members` di `edit`), `lang/id/admin.php`
- Test: `tests/Feature/Admin/CommunityMembersTest.php`

**Interfaces:**
- Consumes: Task 1, `CommunityMembershipService::setRole`.
- Produces rute (grup admin): `PUT admin/communities/{community}/members/{member}` body `{role}` → `admin.communities.members.update`; prop `members: [{id, name, username, role, status}]` pada `admin.communities.edit` (anggota `active`, admin lebih dulu, maks. 200, pencarian nama `members_search`).

- [ ] **Step 1: Write failing tests**: `it('lets site admins change a member role in the admin panel')`; `it('refuses pending rows and rows of another community')`; `it('forbids non-admin users')`; `it('lists active members on the community edit page')`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** controller (validasi `Rule::enum(CommunityMemberRole::class)`), kartu "Anggota" di form edit komunitas (shadcn, sesuai aturan admin), terjemahan `lang/id/admin.php`.
- [ ] **Step 4: Run** `php artisan test tests/Feature/Admin && npm run types` → PASS.
- [ ] **Step 5: Commit** `feat: manage community member roles in the admin panel`

---

### Task 7: Dokumentasi & verifikasi akhir

**Files:**
- Modify: `docs/DESIGN.md` (bagian 1–2 ruang lingkup/peran, 4.4 Komunitas, 5 data & rute, "Terakhir diperbarui"), `CLAUDE.md` bila aturan kerja berubah
- Test: `tests/Browser/CommunityAdminTest.php`

- [ ] **Step 1: Update `docs/DESIGN.md`** hanya sebagai deskripsi situs saat ini (tanpa rasional/rencana): peran komunitas, mode gabung, tab Anggota & Pengaturan, tombol gabung, aturan berita/acara komunitas, tabel `community_members`, kolom baru, rute baru; hapus "keanggotaan, admin komunitas" dari daftar di luar cakupan; perbarui tanggal.
- [ ] **Step 2: Write browser test** `it('lets a community admin create news from the community page')` (login admin komunitas → tab Berita → buat → tampil di daftar), dan `it('shows no horizontal scroll at 360px')` pada halaman komunitas.
- [ ] **Step 3: Run** `composer test:browser` setelah `npm run build` → PASS.
- [ ] **Step 4: Run semua** `php artisan test && npm run lint && npm run types && npm run build && npm run check:no-dark && vendor/bin/pint --test && vendor/bin/phpstan analyse` → semua hijau; periksa visual di 360, 768, 1024, 1280px.
- [ ] **Step 5: Commit** `docs: describe community membership and admins`
