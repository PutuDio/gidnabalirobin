# Workflow Pengembangan & Deployment Bali Rus Tour

Dokumen ini memandu standar alur kerja (workflow) pengembangan, pengujian, dan deployment aplikasi agar stabil dan terhindar dari regresi data.

---

## 1. Prinsip Kerja Utama

1. **Safety First:** Data paket tour eksisting dan opsi harga (`Per Car Max 6 Persons`, `Per Person Min 2 Persons`, dll.) tidak boleh rusak atau terhapus.
2. **Small Diffs:** Setiap perubahan dilakukan modular per fitur/halaman tanpa menyentuh bagian lain yang sudah berjalan normal.
3. **Strict Verification:** Setiap tahap selesai wajib melalui pengecekan `npm run build` dengan hasil exit code 0 (zero error).

---

## 2. Alur Pengembangan Lokal (Local Development)

### A. Persiapan Lingkungan
```bash
# Install dependencies
npm install

# Jalankan server lokal
npm run dev
```
Aplikasi berjalan di `http://localhost:3000`.

### B. Standardisasi Kode & Tipografi
- Semua teks yang tampil di layar wajib memiliki padanan bahasa **English (EN)** dan **Russian (RU)**.
- Gunakan TypeScript strict type checking; hindari penggunaan `any` sembarangan untuk data paket tour dan harga.
- Komponen styling mengacu pada token desain di `docs/tourtravelinbali.com-design.md`.

---

## 3. Alur Pembaruan Data (Content Workflow)

### Menambah atau Mengubah Paket Tour
- Lokasi data: `src/data/tours.ts`.
- Tambahkan data dengan mengikuti tipe `TourPackageItem`:
  - `id` dan `slug` unik (huruf kecil strip, misal `ubud-waterfall-tour`).
  - `pricingOptions` wajib menyertakan label bahasa ganda dan harga basis USD.
  - `itinerary` disusun runut dengan waktu perkiraan dan deskripsi singkat.

### Menguji Integrasi Telegram Webhook Secara Lokal
- Gunakan tool tunnel seperti ngrok atau Cloudflare Tunnel untuk mengekspos endpoint lokal:
  ```bash
  ngrok http 3000
  ```
- Daftarkan webhook Telegram ke URL sementara:
  `https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<NGROK_URL>/api/telegram-webhook`
- Lakukan simulasi chat `/book YYYY-MM-DD` dan periksa pembaruan data kalender.
- **PENTING:** setelah selesai menguji lokal, kembalikan webhook ke URL production, jika tidak bot Ayah akan terus menembak ke ngrok yang sudah mati.

---

## 4. Gerbang Kualitas (Quality Gate) Sebelum Deploy

Sebelum kode didorong (push) ke repository — yang otomatis memicu deploy Vercel — wajib jalankan urutan berikut:

1. **Type Check & Build:**
   ```bash
   npm run build
   ```
   *Wajib lolos tanpa error TypeScript atau layout SSR.*

2. **Lint Check:**
   ```bash
   npm run lint
   ```

3. **Smoke Test Manual:**
   - Buka `/` (Homepage): Cek tombol navigasi, filter bahasa EN/RU, toggle mata uang USD/RUB.
   - Buka `/about`: Pastikan halaman profil memuat foto dan bio pemandu.
   - Buka `/tours/[slug]`: Cek rincian itinerary dan klik tombol pesan WhatsApp untuk memastikan format pesan membawa nama tour terkait.
   - Buka `/calendar`: Pastikan kalender menampilkan tanggal booked dan available.

---

## 5. Alur Database & Migrasi (Neon Postgres)

### A. Setup Awal (Manual — sekali saja)
Ikuti `docs/tech-stack.md` §6 untuk membuat project Neon dan menyalin `DATABASE_URL`.
Untuk pengembangan lokal, buat `.env.local`:
```bash
DATABASE_URL="postgresql://user:pass@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require"
```

### B. Menulis & Menjalankan Migrasi
```bash
# 1. Ubah src/lib/db/schema.ts
# 2. Generate file SQL migrasi
npx drizzle-kit generate

# 3. Terapkan ke database
npx drizzle-kit migrate
```
Aturan:
- File migrasi yang sudah pernah dijalankan **tidak boleh diedit** — buat migrasi baru.
- Perubahan skema wajib direview sebelum `migrate` ke database production.
- Backup tabel sebelum migrasi destruktif (`DROP`, ubah tipe kolom).

---

## 6. Alur Deployment (Vercel + Cloudflare)

### Langkah 1: Hubungkan Repository ke Vercel
1. Buka https://vercel.com → **Add New → Project**.
2. Import repository `PutuDio/gidnabalirobin`.
3. Framework terdeteksi otomatis: Next.js. Build command `next build`, output default.
4. **Environment Variables** — tambahkan `DATABASE_URL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET` untuk Production, Preview, dan Development.
5. **Deploy**.

### Langkah 2: Pasang Domain via Cloudflare
1. Cloudflare → **Add a site** → masukkan domain Hostinger.
2. Ganti nameserver domain di Hostinger ke nameserver Cloudflare.
3. Tambah record `CNAME` `@` dan `www` → `cname.vercel-dns.com`, mode **Proxied**.
4. SSL/TLS → **Full (strict)**.
5. Di Vercel **Settings → Domains**, tambahkan domain tersebut.

### Langkah 3: Daftarkan Webhook Telegram
Setelah domain aktif dan mengarah ke production:
```bash
curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<domain>/api/telegram-webhook&secret_token=<SECRET>"
```
Verifikasi dengan `getWebhookInfo` — `last_error_message` harus kosong.

### Langkah 4: Alur Rilis Rutin
```bash
git add .
git commit -m "feat: ..."
git push origin main
```
Vercel otomatis build & deploy. Pull request mendapat Preview Deployment dengan database Neon yang sama — berhati-hatilah saat menguji operasi tulis.

### Langkah 5: Verifikasi Setelah Deploy
- Buka halaman utama dari jaringan Indonesia **dan** dari jaringan luar (VPN Ukraina/Rusia bila memungkinkan).
- Uji `/api/telegram-webhook` dengan `/status` dari HP Ayah.
- Cek **Vercel → Usage** untuk memantau konsumsi bandwidth terhadap kuota 100 GB.

> **Pengingat:** paket Hobby berstatus non-komersial menurut ToS Vercel. Pantau penggunaan; bila traffic naik signifikan, pertimbangkan upgrade ke Pro atau migrasi ke VPS sesuai `tech-stack.md`.
