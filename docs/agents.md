# Instruksi & Batasan AI Agent (agents.md)

Dokumen ini memuat aturan mutlak bagi setiap AI Agent / asisten koding yang bekerja pada repository **Bali Rus Tour**.

---

## 1. Aturan Mutlak (Inviolable Rules)

1. **JANGAN MERUSAK DATA TOUR LAMA:**
   Daftar paket tour eksisting dan opsi harga (`Per Car Max 6 Persons`, `Per Person Min 2 Persons · All Included`, dsb.) **dilarang keras diubah, dikurangi, atau dihapus**. Modifikasi hanya boleh berupa penambahan data pendukung (*slug*, *itinerary*, *included/excluded*).
2. **DUA BAHASA SELALU AKTIF (EN & RU):**
   Setiap komponen, tombol, label, atau rute baru wajib mendukung dwibahasa: **English** dan **Russian**. Jangan pernah meninggalkan hardcoded teks satu bahasa saja.
3. **PATUHI TOKEN DESAIN ACUAN:**
   Semua styling komponen baru wajib berpedoman pada `docs/tourtravelinbali.com-design.md`:
   - Aksen utama: Lime `#AEEA00`
   - Tombol aksi: Bentuk kapsul penuh (`rounded-full`)
   - Sudut card: Lembut (`rounded-2xl` / `rounded-xl`)
4. **HINDARI FITUR SILUMAN (YAGNI):**
   Jangan menambahkan fitur yang tidak diminta pengguna (misal: payment gateway perbankan, user authentication login/register, fitur sewa mobil terpisah, sistem cart belanja). Website ini difokuskan pada tur wisata dan booking langsung ke WhatsApp.
5. **ZERO WEB DASHBOARD UNTUK KALENDER:**
   Pengelolaan tanggal booking ayah dilakukan **hanya via Telegram Bot**. Jangan membuat halaman admin login berbasis web yang rumit jika tidak diminta.
6. **DATABASE HANYA NEON POSTGRES:**
   Semua data dinamis (tanggal booking, ulasan pengunjung) disimpan di Neon PostgreSQL via `@neondatabase/serverless` + Drizzle ORM. **Dilarang** membuat database lokal, SQLite, file JSON sebagai penyimpanan produksi, atau menyimpan data dinamis di `src/data/`.
   Data paket tour & harga tetap berupa file statis TypeScript — bukan di database.
7. **HOSTING TETAP VERCEL (UNTUK SAAT INI):**
   Jangan menambahkan konfigurasi Docker, PM2, Nginx, atau VPS. Jangan membuat `Dockerfile` atau `ecosystem.config.js`. Semua deployment lewat Vercel.
   Migrasi ke VPS hanya boleh dilakukan bila pengguna memerintahkan secara eksplisit.
8. **RAHASIA TIDAK BOLEH MASUK REPOSITORY:**
   `DATABASE_URL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET` hanya boleh berada di `.env.local` (gitignored) dan Vercel Environment Variables. Jangan pernah menulis nilainya di kode, dokumentasi, atau commit.
9. **QUERY DATABASE HARUS LEWAT DRIZZLE:**
   Jangan menulis raw string SQL yang diinterpolasi dari input pengguna. Gunakan query builder Drizzle atau parameterized query. Semua route API wajib memvalidasi input sebelum menulis ke database.

---

## 2. Navigasi & Struktur Menu yang Disetujui

- **Dihapus:** Menu `Destinations` pada Navbar.
- **Diubah:** `Tour Packages` diganti menjadi **Tour** (RU: **Туры**).
- **Struktur Halaman Resmi:**
  - `/` (Beranda: Hero, Weather, Tour List, Video Spotlight, Photo Strip Gallery, Testimonials + Review Form, Contact)
  - `/about` (Halaman Mandiri Tentang Pemandu)
  - `/tours/[slug]` (Halaman Dinamis Detail Tour & Itinerary)
  - `/calendar` (Kalender Ketersediaan Booking)

---

## 3. Protokol Eksekusi & Disiplin Tahapan

- **TIDAK BOLEH EKSEKUSI TAHAP BARU TANPA INSTRUKSI USER:**
  Agent dilarang memulai penulisan kode atau modifikasi file tahap berikutnya sebelum user memberikan persetujuan eksplisit.
- **PENGUJIAN SETELAH SETIAP PERUBAHAN:**
  Setelah mengedit kode, wajib menjalankan verifikasi build:
  ```bash
  npm run build
  ```

- **PEMBEDAAN EKSEKUSI OTOMATIS VS LANGKAH MANUAL:**
   - **Otomatis:** Jika tugas berada di dalam lingkup kode lokal (penulisan TypeScript, komponen Next.js, penyesuaian Tailwind, skema data, pengujian build) -> Agent mengeksekusi langsung secara mandiri.
   - **Manual:** Jika tugas memerlukan tindakan eksternal di luar jangkauan kode (misalnya: pembuatan bot via `@BotFather` di Telegram, pengambilan `BOT_TOKEN` & `CHAT_ID`, pengaturan DNS di Hostinger/Cloudflare, pengisian environment variable rahasia) -> Agent **WAJIB memberitahu pengguna dan menyediakan panduan langkah demi langkah (step-by-step) yang terperinci, jelas, dan runut**. Jangan pernah berasumsi aksi eksternal telah selesai tanpa instruksi/data dari pengguna.

- **FORMAT LAPORAN UNTUK TUGAS MANUAL:**
  Saat sebuah tahap memerlukan aksi pengguna, agent wajib berhenti dan menyampaikan laporan dengan struktur berikut, bukan sekadar menyebut "butuh token":

  ```text
  ## Perlu tindakan manual
  Tugas : <nama singkat>
  Kenapa : <alasan tidak bisa otomatis>
  Estimasi waktu : <misal 5 menit>

  Langkah:
  1. <langkah konkret, sebutkan URL/menu yang diklik>
  2. ...

  Yang perlu dikirim balik ke saya:
  - <nilai yang dibutuhkan, mis. DATABASE_URL>

  Setelah itu saya akan: <apa yang agent kerjakan berikutnya>
  ```

  Satu laporan = satu tugas. Jangan menggabungkan 4 tugas manual dalam satu paragraf panjang.

### Daftar Tugas Manual yang Sudah Diketahui
| Tugas | Bisa Otomatis? | Panduan |
|---|---|---|
| Buat project Neon & ambil `DATABASE_URL` | Tidak | `tech-stack.md` §6.A |
| Buat bot via `@BotFather` & ambil token | Tidak | `tech-stack.md` §6.B |
| Ambil `TELEGRAM_ADMIN_CHAT_ID` | Tidak | `tech-stack.md` §6.B |
| Isi Environment Variables di Vercel | Tidak | `tech-stack.md` §6.C |
| Daftarkan webhook Telegram | Tidak (butuh domain aktif) | `tech-stack.md` §6.D |
| Pindah nameserver domain ke Cloudflare | Tidak | `tech-stack.md` §6.E |
| Uji akses dari jaringan Ukraina/Rusia | Tidak (butuh VPN/tamu) | `tech-stack.md` §2 |
| Menulis kode, komponen, skema, migrasi | **Ya** | — |
| Menjalankan build & lint | **Ya** | — |

---

## 4. Referensi Dokumen Penting

Sebelum bekerja, baca `AGENTS.md` lalu `docs/progress.md` untuk status lintas agent. Setelah perubahan atau tahap selesai, perbarui `docs/progress.md`.

Saat bekerja, selalu rujuk dokumen berikut:
1. `docs/REDESIGN_SPEC.md` — Rencana fitur, data schema, dan urutan pengerjaan.
2. `docs/tourtravelinbali.com-design.md` — Panduan visual, warna, dan komponen.
3. `docs/tech-stack.md` — Penjelasan arsitektur hosting internasional, database, dan optimasi bandwidth.
4. `docs/workflow.md` — Standar commit, build, dan deployment.
