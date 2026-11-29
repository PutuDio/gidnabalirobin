# Tech Stack, Hosting & Database Architecture

Dokumen ini mendefinisikan stack teknologi, strategi hosting untuk audiens internasional, serta arsitektur database untuk Bali Rus Tour.

> **Perubahan keputusan (2026-11-20):** Hosting akhirnya **tetap di Vercel** dan database memakai **Neon PostgreSQL**, bukan Hostinger VPS + SQLite. Alasan: memanfaatkan masa aktif domain dan menekan biaya operasional. Rencana Hostinger VPS ditunda sampai domain perlu diperpanjang/dimigrasikan.

---

## 1. Core Tech Stack

| Layer | Teknologi | Alasan Pemilihan |
|---|---|---|
| **Framework** | Next.js 15 (App Router) | SSR + SSG untuk SEO, API Routes untuk webhook Telegram sudah satu paket |
| **Language** | TypeScript | Menjaga tipe data tur, harga, dan tanggal booking bebas runtime bug |
| **Styling** | Tailwind CSS v3 | Utility-first, bundel CSS kecil, responsif cepat |
| **Animations** | Framer Motion | Transisi modal, drawer, dan card hover |
| **Carousel/Slider** | Swiper & Native CSS Scroll | Ringan dan lancar di perangkat mobile |
| **Icons** | Lucide React | Tree-shakeable, hanya import yang dipakai |
| **Multi-Language** | React Context (`src/lib/i18n.tsx`) | Ringan, EN & RU instan tanpa overhead dependency |
| **Multi-Currency** | Context + Frankfurter API (`src/lib/currency.tsx`) | Konversi USD → RUB dengan cache lokal |
| **Hosting** | Vercel | Deploy git-push, preview per PR, HTTPS otomatis |
| **Database** | Neon PostgreSQL (serverless) | Postgres penuh, free tier cukup, autosuspend hemat biaya |
| **DB Driver** | `@neondatabase/serverless` | Driver HTTP — aman di serverless, tanpa connection exhaustion |
| **ORM / Migration** | Drizzle ORM + `drizzle-kit` | Ringan, type-safe, migrasi SQL versioned |
| **Bot** | Telegram Bot API (webhook) | Ayah kelola tanggal booking dari HP, tanpa dashboard web |

---

## 2. Hosting: Vercel + Cloudflare Proxy

### Arsitektur

```text
Visitor (Ukraina / Rusia / Eropa / Global)
               │
               ▼
     [ Cloudflare DNS + Proxy ]      <-- IP yang dilihat pengunjung = IP Cloudflare
               │  CNAME → cname.vercel-dns.com
               ▼
        [ Vercel Edge Network ]
               │
               ├──> Next.js App (SSR/SSG)
               ├──> /api/testimonials
               └──> /api/telegram-webhook
               │
               ▼
        [ Neon PostgreSQL ]
```

### Konfigurasi Cloudflare yang Dipakai
- Domain dari Hostinger diarahkan ke nameserver Cloudflare (gratis).
- Record `CNAME` → `cname.vercel-dns.com`, mode **Proxied** (awan oranye aktif).
- SSL/TLS mode: **Full (strict)**.
- Cache rules: HTML/API **Bypass**, aset statis (`/_next/static/*`, gambar, video) **Cache Everything** dengan TTL panjang.

### Mengapa Cloudflare di Depan Vercel Penting di Sini
Vercel berjalan di atas AWS CloudFront. Sebagian rentang IP CloudFront dibatasi oleh ISP di Ukraina, Rusia, dan kawasan CIS. Dengan proxying lewat Cloudflare:
- Pengunjung melakukan koneksi ke IP anycast Cloudflare, bukan langsung ke CloudFront.
- Peering Cloudflare dengan ISP Eropa Timur jauh lebih baik dan tidak terkena daftar blokir yang sama.

> **Peringatan jujur:** ini mitigasi, **bukan jaminan mutlak**. Bila trafik origin Cloudflare → Vercel tetap diputus pada level tertentu, satu-satunya solusi pasti adalah memindahkan origin ke non-CloudFront (VPS). Mitigasi ini wajib diuji langsung dari jaringan Ukraina/Rusia (mis. lewat VPN atau meminta tamu mencoba) sebelum dianggap berhasil.

### Batasan Paket Vercel (Hobby — sesuai keputusan saat ini)
| Parameter | Hobby | Catatan |
|---|---|---|
| Fast Data Transfer | ~100 GB/bulan | Menjadi batas terketat untuk video |
| Function execution | 100 GB-hours | Cukup untuk API kecil |
| Domain kustom | 1 | Cukup (domain yang ada) |
| **Penggunaan komersial** | **Dilarang ToS** | Website tour berbayar = komersial. Risiko suspend. Pro = $20/bln |

Keputusan saat ini: **Hobby**. Risiko ToS diterima sementara. Risiko ini dicatat agar tidak mengagetkan saat traffic naik.

---

## 3. Database: Neon PostgreSQL

### Kapasitas Free Tier
| Parameter | Neon Free | Kebutuhan Proyek | Kesimpulan |
|---|---|---|---|
| Storage | 0.5 GB | 2 tabel kecil, < 5 MB/tahun | Sangat aman |
| Compute | 191 jam/bulan | Autosuspend saat idle | Aman |
| Cold start | ± 300–500 ms setelah idle | Hanya pada request pertama | Dapat ditoleransi |
| Koneksi | Serverless HTTP driver | Tanpa pool | Aman |

Neon hanya dipakai untuk data yang **berubah-ubah**. Data paket tour dan harga tetap berupa file statis TypeScript agar nol beban database dan nol egress.

### Skema Tabel

```sql
-- Tanggal yang sudah dibooking (dikelola via Telegram Bot)
CREATE TABLE booked_dates (
  id          SERIAL PRIMARY KEY,
  date        DATE NOT NULL,
  tour_slug   TEXT,                                  -- NULL = berlaku untuk semua tur
  status      TEXT NOT NULL DEFAULT 'booked'
              CHECK (status IN ('booked', 'blocked', 'available')),
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (date, tour_slug)
);

-- Ulasan pengunjung dari form testimonial
CREATE TABLE testimonials (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  country     TEXT,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_testimonials_status ON testimonials (status, created_at DESC);
CREATE INDEX idx_booked_dates_date  ON booked_dates (date);
```

### Prinsip Akses Data
1. Gunakan `@neondatabase/serverless` (HTTP), **bukan** `pg` dengan pool — pool akan habis di lingkungan serverless.
2. Semua query dibungkus Drizzle ORM agar tipe konsisten dengan TypeScript.
3. Migrasi dijalankan dengan `drizzle-kit generate` → file SQL versioned → `drizzle-kit migrate`.
4. Endpoint publik hanya boleh membaca `testimonials` dengan `status = 'approved'`.
5. Penulisan `booked_dates` **hanya** dari `/api/telegram-webhook` yang memvalidasi `chat_id` Ayah.

---

## 4. Strategi Bandwidth (Paling Kritis di Vercel Hobby)

Video adalah penyebab utama kuota 100 GB habis. Estimasi: isi `public/` saat ini ±151 MB, sehingga ~660 pemutaran penuh sudah menghabiskan kuota sebulan.

### Aturan Wajib
1. **Video spotlight gabungan** (1 file, sesuai permintaan) dikompresi: H.264/AAC, 1080p, CRF 28, target **≤ 12 MB**. Idealnya 720p untuk mobile.
2. **Jangan preload video.** Gunakan `preload="none"` + `poster` gambar. Video baru diunduh saat pengunjung menekan tombol play.
3. **Cache panjang di Cloudflare:** aset `/_next/static/*` dan `/videos/*` di-cache TTL 1 bulan. Setelah sekali di-cache, pemutaran berikutnya tidak menyentuh kuota Vercel.
4. **Opsi cadangan bila kuota tetap jebol:** pindahkan video ke **YouTube unlisted** (embed) atau **Cloudflare Stream** ($5/1000 menit tersimpan). Ini mengeluarkan video sepenuhnya dari kuota Vercel.
5. **Gambar** wajib melalui `next/image` (WebP/AVIF otomatis) dan di-cache Cloudflare.

### Target Performa
- First Load JS < 200 KB untuk halaman detail tur.
- LCP < 2.5 s pada koneksi 4G.
- Tidak ada video yang diunduh otomatis saat halaman dibuka.

---

## 5. Integrasi Telegram Bot (Zero Web Dashboard)

### Alur
1. Ayah mengirim perintah ke bot: `/book 2026-11-20`.
2. Telegram mengirim POST ke `https://<domain>/api/telegram-webhook`.
3. Route memverifikasi header `X-Telegram-Bot-Api-Secret-Token` dan mencocokkan `chat_id` dengan `TELEGRAM_ADMIN_CHAT_ID`.
4. Data ditulis ke tabel `booked_dates` melalui Drizzle.
5. Bot membalas: *"✅ 20 Nov 2026 ditandai BOOKED."*
6. Halaman `/calendar` membaca `booked_dates` dan langsung menampilkan tanggal tersebut sebagai terisi.

### Daftar Perintah Bot
| Perintah | Fungsi |
|---|---|
| `/book YYYY-MM-DD` | Tandai satu tanggal sebagai booked |
| `/book YYYY-MM-DD YYYY-MM-DD` | Tandai rentang tanggal |
| `/unbook YYYY-MM-DD` | Batalkan status booked |
| `/status` | Daftar tanggal terisi bulan berjalan |
| `/help` | Daftar perintah |

### Environment Variables
| Variabel | Sumber | Sifat |
|---|---|---|
| `DATABASE_URL` | Neon Dashboard → Connection String | Rahasia |
| `TELEGRAM_BOT_TOKEN` | `@BotFather` | Rahasia |
| `TELEGRAM_ADMIN_CHAT_ID` | `getUpdates` setelah kirim pesan ke bot | Rahasia |
| `TELEGRAM_WEBHOOK_SECRET` | Dibuat sendiri (string acak) | Rahasia |

Semua variabel dipasang di **Vercel → Settings → Environment Variables** untuk environment Production, Preview, dan Development. File `.env.local` hanya untuk pengembangan lokal dan tidak pernah di-commit.

---

## 6. Langkah Manual yang Harus Dikerjakan Pengguna

Bagian ini **tidak bisa dieksekusi otomatis oleh agent** karena memerlukan akun dan kredensial eksternal.

### A. Membuat Database Neon
1. Buka https://neon.tech → daftar (bisa pakai GitHub/Google).
2. **Create Project** → pilih region **AWS eu-central-1 (Frankfurt)** — paling dekat untuk tamu Eropa/Ukraina/Rusia.
3. Buka **Connection Details** → salin connection string (`postgresql://...`).
4. Simpan sebagai `DATABASE_URL`.

### B. Membuat Bot Telegram
1. Di Telegram, cari **@BotFather** → kirim `/newbot`.
2. Isi nama bot (mis. `BaliRusTour Booking Bot`) dan username unik (mis. `balirustour_booking_bot`).
3. Salin token yang diberikan → simpan sebagai `TELEGRAM_BOT_TOKEN`.
4. **Ambil Chat ID:** kirim pesan apa saja ke bot yang baru dibuat, lalu buka di browser:
   ```
   https://api.telegram.org/bot<TOKEN>/getUpdates
   ```
   Cari `"chat":{"id":123456789}` → simpan sebagai `TELEGRAM_ADMIN_CHAT_ID`.

### C. Memasang Environment Variable di Vercel
1. Buka project di https://vercel.com → **Settings → Environment Variables**.
2. Tambahkan keempat variabel di atas untuk Production, Preview, dan Development.
3. **Redeploy** agar variabel terpakai.

### D. Mendaftarkan Webhook Telegram
Jalankan sekali di browser atau terminal (setelah deploy production aktif):
```bash
curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<domain>/api/telegram-webhook&secret_token=<SECRET>"
```
Verifikasi:
```bash
curl "https://api.telegram.org/bot<TOKEN>/getWebhookInfo"
```
Harus muncul `"url"` yang benar dan `"last_error_message"` kosong.

### E. Mengarahkan Domain ke Cloudflare
1. Login Cloudflare → **Add a site** → masukkan domain.
2. Cloudflare memberi 2 nameserver. Buka **Hostinger → Domain → Nameservers** → ganti ke nameserver Cloudflare.
3. Tunggu propagasi (5 menit–24 jam).
4. Di Cloudflare **DNS**, tambahkan:
   - `CNAME` `@` → `cname.vercel-dns.com`, **Proxied**
   - `CNAME` `www` → `cname.vercel-dns.com`, **Proxied**
5. **SSL/TLS → Overview → Full (strict)**.
6. Di Vercel **Settings → Domains**, tambahkan domain tersebut.
7. **Uji dari jaringan Ukraina/Rusia** (VPN atau minta tamu) sebelum menganggap masalah akses selesai.
