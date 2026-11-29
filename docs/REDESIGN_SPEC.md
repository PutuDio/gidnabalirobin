# Spesifikasi Redesign & Dinamisasi Website Bali Rus Tour

Dokumen acuan desain: [tourtravelinbali.com-design.md](./tourtravelinbali.com-design.md)  
Status: Perencanaan Arsitektur & Spesifikasi Terintegrasi  
Target Framework: Next.js 15 (App Router) + Tailwind CSS + TypeScript  
Hosting: Vercel (paket Hobby) + Cloudflare Proxy  
Database: Neon PostgreSQL — driver `@neondatabase/serverless` + Drizzle ORM  

---

## 1. Ringkasan & Prinsip Utama

Transformasi website Bali Rus Tour menjadi website dinamis modern tanpa merusak data inti yang sudah berjalan stabil:
1. **Preservasi Data Tour & Pricing:** Seluruh paket tour eksisting dan opsi harga (`Per Car Max 6 Persons`, `Per Person Min 2 Persons · All Included`, dll.) **wajib dipertahankan 100%**. Hanya ditambahkan data pendukung (*slug*, *itinerary*, *included/excluded*).
2. **Penyesuaian Menu Navbar:** Menghapus menu *Destinations*, dan mengubah nama *Tour Packages* menjadi **Tour**.
3. **Halaman Mandiri About Me (`/about`):** Memisahkan profil dan kredensial driver ke rute tersendiri.
4. **Halaman Detail Tour & Itinerary (`/tours/[slug]`):** Halaman dinamis dengan jadwal rute terperinci terinspirasi layout `tourtravelinbali.com`.
5. **Form Ulasan Pengunjung di Testimoni:** Form interaktif di bawah daftar testimoni agar pengunjung dapat menulis ulasan langsung.
6. **Kalender Ketersediaan (Availability Calendar) via Telegram:** Menampilkan tanggal yang sudah dibooking. Ayah mengelola ketersediaan langsung via chat Telegram Bot tanpa perlu login dashboard admin web.
7. **Gallery Video Tunggal & Foto Strip:** 1 blok pemutar video kompilasi fokus, sementara galeri foto strip horizontal geser samping dipertahankan.
8. **Fitur Eksisting Tetap Aktif:** Multi-bahasa (EN / RU) dan toggle mata uang (USD / RUB dengan live rate).

---

## 2. Batasan Ruang Lingkup & Perubahan Menu

### A. Navigasi & Menu Baru
- **Dihapus:** Menu `Destinations` (tidak diperlukan di nav bar).
- **Diubah:** `Tour Packages` diubah menjadi **Tour** (RU: **Туры**).
- **Struktur Menu Navbar Akhir:**
  1. **Home** (`/`)
  2. **Tour** (`/#tour-packages` atau `/tours`)
  3. **Gallery** (`/#gallery`)
  4. **Calendar** (`/calendar` atau `/#calendar`)
  5. **Testimonials** (`/#testimonials`)
  6. **About Me** (`/about`)
  7. **Contact** (`/#contact`)

### B. Paket Tour & Harga (Inviolable / Tidak Boleh Rusak)
- Daftar paket tour yang ada saat ini (`ubud-tour`, `karangasem-tour`, `nusa-penida-tour`, `lempuyang-tour`, `snorkeling-tour`, `rafting-tour`, `atv-tour`, dll.) tidak boleh dihapus atau diubah skema biayanya.
- Ketentuan harga eksisting wajib dipertahankan persis:
  - Opsi mobil: `Per Car` / `Max 6 Persons` (misal 75 USD).
  - Opsi per orang: `Per Person` / `Min 2 Persons · All Included`.
- Penambahan yang dilakukan hanya bersifat pelengkap:
  - Jadwal rute terperinci (Itinerary breakdown per jam).
  - Fasilitas Include & Exclude.
  - Link menuju halaman detail `/tours/[slug]`.

---

## 3. Fitur Baru Terperinci

### A. Halaman Detail Paket Tour Dinamis (`/tours/[slug]`)
- **Tampilan Mengacu `tourtravelinbali.com`:**
  - Hero banner foto/video paket tour.
  - Ringkasan cepat: Durasi, lokasi penjemputan, bahasa pemandu.
  - **Itinerary Timeline:** Rute jam demi jam (contoh: 08:00 Penjemputan -> 09:30 Air Terjun -> 12:00 Makan Siang -> ...).
  - **Include & Exclude:** Checklist jelas fasilitas yang didapat (tiket masuk, mobil AC, driver berbahasa Rusia/Inggris, BBM) dan yang tidak didapat.
  - **Sticky Booking Card:** Pilihan paket harga (`Per Car` / `Per Person`), konversi live USD/RUB, dan tombol pesan instan ke WhatsApp dengan template pesan otomatis nama paket bersangkutan.

### B. Form Ulasan Pengunjung di Testimoni (`Testimonials.tsx`)
- Di bagian atas: Menampilkan daftar ulasan pengunjung eksisting.
- Di bagian paling bawah section testimoni: Ditambahkan **Review Submission Form**:
  - Kolom input: Nama Pengunjung, Asal Negara / Bahasa, Pilihan Rating (Bintang 1–5), Teks Ulasan / Pengalaman.
  - Aksi kirim: Mengirim ulasan via API endpoint Next.js (`/api/testimonials`).
  - Notifikasi otomatis: Setiap ada review baru masuk, sistem langsung mengirim pesan notifikasi ke Telegram Ayah/Admin untuk ditinjau atau langsung di-approve.

### C. Kalender Ketersediaan (Availability Calendar) Terintegrasi Telegram
- **Tujuan:** Menampilkan tanggal-tanggal di mana jadwal driver sudah penuh (Booked) vs masih kosong (Available) kepada calon penyewa.
- **Tampilan Kalender (Frontend):**
  - Komponen kalender bulanan interaktif.
  - Tanggal dengan status **Booked** ditandai visual tegas (merah lembut / badge "Booked").
  - Tanggal dengan status **Available** dapat diklik pengunjung untuk langsung diarahkan booking tanggal tersebut ke WhatsApp.
- **Manajemen Tanpa Dashboard (Zero Web Dashboard):**
  - Ayah mengelola status tanggal sepenuhnya lewat Telegram Bot pribadi di HP.
  - Contoh perintah bot Telegram:
    - `/book 2026-11-15` -> Menandai tanggal 15 November 2026 sebagai Booked.
    - `/book 2026-11-15 2026-11-18` -> Menandai rentang tanggal booked.
    - `/unbook 2026-11-15` -> Mengosongkan kembali tanggal tersebut jika batal.
    - `/status` -> Menampilkan daftar tanggal yang sedang dibooking bulan ini.
    - Atau menggunakan tombol keyboard interaktif di Telegram (*Inline Calendar Keyboard*).
  - Webhook Telegram (`/api/telegram-webhook`) menulis ke tabel `booked_dates` di **Neon PostgreSQL**. Tidak ada dashboard web — Telegram adalah satu-satunya antarmuka admin.

### D. Halaman Mandiri About Me (`/about`)
- Rute tersendiri: `src/app/about/page.tsx`.
- Memuat foto profil pemandu, cerita latar belakang kemampuan bahasa Rusia & pemahaman budaya lokal Bali, standar kendaraan, lisensi resmi pariwisata Bali, serta tombol kontak langsung.

### E. Gallery: Video Spotlight Tunggal + Foto Horizontal
- **Video Spotlight:** 1 unit player video highlight fokus di atas galeri foto (menyiapkan wadah siap pakai untuk 1 file video gabungan yang akan diberikan pengguna).
- **Photo Gallery:** Strip foto horizontal auto-scroll & drag-to-scroll eksisting tetap dipertahankan.

---

## 4. Struktur Rute Next.js App Router

```text
src/app/
├── layout.tsx                 # Root layout (Provider i18n & currency)
├── globals.css                # Style global + token warna acuan
├── page.tsx                   # Homepage (Hero, Weather, Tours, Video Spotlight, Photo Gallery, Testimonials + Review Form, Contact)
├── about/
│   └── page.tsx               # Halaman Mandiri About Me
├── calendar/
│   └── page.tsx               # (Atau section) Kalender Ketersediaan Booking
├── tours/
│   └── [slug]/
│       └── page.tsx           # Halaman Dinamis Detail Tour & Itinerary
└── api/
    ├── booked-dates/
    │   └── route.ts           # GET tanggal terisi untuk halaman kalender
    ├── testimonials/
    │   └── route.ts           # POST ulasan baru (status pending) + notif Telegram
    └── telegram-webhook/
        └── route.ts           # POST dari Telegram: /book, /unbook, /status

src/lib/db/
├── index.ts                   # Inisialisasi Drizzle + neon-http
└── schema.ts                  # Definisi tabel booked_dates & testimonials

---

## 5. Skema Data Terstruktur

### A. Paket Tour (`src/data/tours.ts`)
Menggabungkan data eksisting dengan tambahan itinerary:

```typescript
export interface PricingOption {
  priceUSD: number;
  label: { en: string; ru: string };   // e.g. "Per Car" / "Per Person"
  note: { en: string; ru: string };    // e.g. "Max 6 Persons" / "Min 2 Persons · All Included"
}

export interface ItineraryStep {
  time?: string;                       // e.g. "08:30"
  title: { en: string; ru: string };
  description: { en: string; ru: string };
}

export interface TourPackageItem {
  id: string;                          // id eksisting, misal "ubud-tour"
  slug: string;                        // "ubud-tour"
  title: { en: string; ru: string };
  subtitle?: { en: string; ru: string };
  media: {
    type: 'image' | 'video';
    src: string;
    label: { en: string; ru: string };
  }[];
  highlights: { en: string[]; ru: string[] };
  pricingOptions: PricingOption[];     // Data harga eksisting dipertahankan 100%
  duration: { en: string; ru: string };
  itinerary: ItineraryStep[];          // Penambahan jadwal detail
  included: { en: string[]; ru: string[] };
  excluded: { en: string[]; ru: string[] };
}
```

### B. Database Neon — Tabel `booked_dates`

Skema SQL lengkap ada di [`tech-stack.md`](./tech-stack.md). Ringkasan:

```sql
CREATE TABLE booked_dates (
  id          SERIAL PRIMARY KEY,
  date        DATE NOT NULL,
  tour_slug   TEXT,                                  -- NULL = berlaku semua tur
  status      TEXT NOT NULL DEFAULT 'booked'
              CHECK (status IN ('booked', 'blocked', 'available')),
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (date, tour_slug)
);
```

Padanan Drizzle (`src/lib/db/schema.ts`):

```typescript
import { pgTable, serial, date, text, timestamp, unique } from 'drizzle-orm/pg-core';

export const bookedDates = pgTable('booked_dates', {
  id:        serial('id').primaryKey(),
  date:      date('date').notNull(),
  tourSlug:  text('tour_slug'),
  status:    text('status').notNull().default('booked'),
  note:      text('note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({ uniqDateTour: unique().on(t.date, t.tourSlug) }));
```

### C. Database Neon — Tabel `testimonials`

Ulasan masuk berstatus `pending`; tampil di website hanya setelah `approved`. Setiap ulasan baru memicu notifikasi ke Telegram Ayah.

```sql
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
```

---

## 6. Integrasi Style Token `tourtravelinbali.com`

- **Primary Accent:** Lime `#AEEA00` (Hover: `#D7F57A`, Tint: `#F3FBD0`).
- **Surface & Dark:** Clean white `#FFFFFF`, Dark `#000000`, Neutral `#F5F5F5`.
- **Button Radius:** Pill shape (`rounded-full`) untuk seluruh tombol aksi WhatsApp dan submit form.
- **Card Shape:** Sudut melengkung rapi (`rounded-2xl` / `rounded-xl`).
- **Typography:** Inter Variable untuk keterbacaan tinggi dan Cormorant Garamond sebagai aksen khas Bali.

---

## 7. Tahapan Eksekusi Bertahap (Roadmap)

Roadmap resmi memakai urutan **UI-first, feature-by-feature**. Setup Neon, Telegram, environment variables, dan API tidak dilakukan sebelum UI fitur yang memerlukannya selesai dan disetujui.

| Fase | Fokus | Output / Verifikasi |
|---|---|---|
| **0** | Audit dan baseline | Pemetaan source, asset, data, harga, route, dependency, dan build tanpa mengubah kode. |
| **A** | Redesign UI utama | Homepage, navbar, section lama, layout, responsive, dan visual baru; fungsi lama tetap berjalan. Bagian lama yang tidak sesuai boleh dihapus atau dipindahkan sesuai spesifikasi. |
| **B** | UI fitur baru tanpa backend | UI `/about`, `/tours/[slug]`, `/calendar`, form review, video spotlight, dan photo strip memakai data statis/dummy. |
| **C1** | Integrasi detail tour | Hubungkan route detail dengan data TypeScript, itinerary, pricing, currency, dan WhatsApp. Tidak perlu Neon. |
| **C2** | Integrasi kalender | Setelah UI kalender disetujui: setup Neon manual, schema/migrasi/API, lalu koneksi UI. Telegram dan webhook masuk setelah credential tersedia. |
| **C3** | Integrasi testimonials | Setelah UI form disetujui: gunakan Neon yang sama, validasi, API, status pending, lalu notifikasi Telegram. |
| **C4** | Integrasi media dan polish | Masukkan asset final, optimasi video, gallery, accessibility, dan responsive behavior. |
| **D** | Release verification | Build, lint, smoke test, Preview Vercel, dan production deploy setelah semua gate lolos. |

Setiap fase dikerjakan maksimal satu atau dua langkah, diverifikasi, lalu dicatat di `docs/progress.md`. `docs/progress.md` menyimpan status aktual; tabel ini menyimpan kontrak urutan yang disetujui.
