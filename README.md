# ichsanfachri.my.id — Portfolio + Admin Panel

Website profil Ichsan Fachri Siroj. Dibuat dengan **Next.js 15 (full stack)**, Tailwind CSS v4, PostgreSQL (Drizzle ORM), dan object storage S3-compatible.

| Host | Fungsi |
|---|---|
| `ichsanfachri.my.id` | Website publik (light/dark mode, navy & hitam) |
| `admin.ichsanfachri.my.id` | Panel admin: login, edit profil/experience/projects/skills/awards, upload foto & PDF |

Satu aplikasi melayani dua host. `src/middleware.ts` me-rewrite `admin.*` ke route `/admin/*`, dan `/admin` di domain utama selalu 404.

## Struktur singkat
```
src/app/page.tsx                 halaman publik (data dari DB)
src/app/admin/login              login admin
src/app/admin/(dash)/*           halaman CRUD (dilindungi session)
src/app/api/admin/upload         upload file → object storage + tabel media
src/db/schema.ts                 skema database
src/db/seed.ts                   akun admin + konten awal dari CV
drizzle/                         file migrasi SQL
vercel.json                      region fungsi (sin1, dekat database)
.github/workflows/ci.yml         typecheck + lint
```

## Jalankan lokal
```bash
cp .env.example .env            # isi DATABASE_URL, AUTH_SECRET, dll.
npm install
npm run db:migrate
npm run db:seed
npm run dev
```
- Publik: http://localhost:3000
- Admin: http://admin.localhost:3000 (browser otomatis mengarahkan `*.localhost` ke 127.0.0.1)

## Deploy (Vercel)

Proyek Vercel terhubung ke repo GitHub ini; setiap push ke `main` otomatis di-deploy.

1. **Environment Variables** (Settings → Environment Variables): `DATABASE_URL`, `AUTH_SECRET`,
   `NEXT_PUBLIC_SITE_URL`, semua `S3_*`, dan `NEXT_PUBLIC_GA_ID` (opsional, GA4). Lihat `.env.example`. Perubahan baru berlaku setelah redeploy.
2. **Domains:** tambahkan `ichsanfachri.my.id`, `www`, dan `admin`. Di DNS, ikuti record yang
   ditampilkan Vercel (apex memakai A record; `www` dan `admin` memakai CNAME).
3. **Database:** PostgreSQL transaction pooler. Migrasi dijalankan manual: `npm run db:migrate`.
4. **Upload file:** maksimal 4 MB (batas body request Vercel).

## Cara update konten
Buka `admin.ichsanfachri.my.id`, login, lalu edit. Perubahan langsung tampil di website. Foto/PDF diunggah lewat tombol **Upload** di form, atau lewat menu **Media**.

## Mengubah skema database
Edit `src/db/schema.ts`, jalankan `npm run db:generate`, lalu commit folder `drizzle/`. Migrasi akan jalan otomatis saat deploy.
