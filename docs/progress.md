 # Status Proyek & Penghubung Agent

 Dokumen ini menyinkronkan konteks kerja antara Orca Chat, 9Router, dan pengguna. Baca sebelum melanjutkan pekerjaan; perbarui setelah satu atau dua langkah selesai, sebelum berhenti, dan saat meminta tindakan manual.

 ## Aturan kerja

 1. **Tentukan maksud prompt.** Klasifikasikan sebagai eksekusi, penjelasan/diskusi, atau campuran. Jalankan perubahan hanya jika diminta; untuk permintaan ambigu yang berdampak pada perubahan, tanyakan maksudnya. Jangan menanyakan ulang hal yang sudah jelas dari konteks.
 2. **Baca dokumen dahulu.** Mulai dari `AGENTS.md`, lalu `docs/agents.md` dan dokumen terkait tugas. Gunakan spesifikasi, stack, desain, dan workflow sebagai sumber konteks; jangan mengarang isi dokumen yang belum ada.
 3. **Konteks stack saat ini.** Deploy menggunakan **Vercel** dan database **PostgreSQL di Neon**. Pilihan ini sementara selama masa aktif domain; jangan migrasikan ke VPS atau menambahkan Docker tanpa instruksi eksplisit. Detail teknis yang lebih lengkap ada di `docs/tech-stack.md`.
 4. **Bedakan tindakan otomatis dan manual.** Kerjakan perubahan repo yang diminta secara otomatis. Untuk akun, dashboard eksternal, DNS, rahasia, atau konfigurasi yang tidak dapat diakses, tandai sebagai manual dan berikan langkah berurutan yang lengkap, sesuai antarmuka/versi yang dapat diverifikasi. Jangan mengklaim tindakan manual sudah selesai.
 5. **Hentikan pengulangan gagal.** Jika otomasi mengalami kendala/error berulang tanpa kemajuan, hentikan percobaan, jelaskan error dan yang sudah dicoba, lalu minta bantuan pengguna atau berikan langkah manual yang aman.
 6. **Bekerja bertahap.** Kerjakan maksimal satu atau dua langkah konkret, lalu laporkan hasil dan verifikasi sebelum tahap berikutnya. Pisahkan tahap dan langkah dengan jelas. Jangan menunggu persetujuan untuk langkah berikutnya jika instruksi pengguna sudah memberi izin menyelesaikan seluruh tugas.
 7. **Sinkronkan status.** Catat perubahan, keputusan, verifikasi, hambatan, dan langkah berikut di dokumen ini supaya sesi/agent lain dapat melanjutkan. Jangan mencatat rahasia atau nilai kredensial.

 ## Dokumen rujukan

- `AGENTS.md` — pintu masuk instruksi umum untuk semua agent.
- `docs/agents.md` — aturan proyek, batasan fitur, dan protokol tindakan manual.
- `docs/REDESIGN_SPEC.md` — ruang lingkup dan roadmap redesign.
- `docs/tech-stack.md` — stack, hosting, database, dan setup manual.
- `docs/workflow.md` — workflow pengembangan, verifikasi, dan deployment.
- `docs/tourtravelinbali.com-design.md` — acuan visual.

## Status redesign

| Fase | Fokus | Status | Catatan |
|---|---|---|---|
| 0 | Audit dan baseline | Selesai | Build lolos; struktur dan gap dicatat di bawah. |
| A | Koreksi struktur UI utama | Selesai — user menyetujui lanjut Fase B | Checkpoint 17: UI utama selesai; fungsi lama EN/RU, USD/RUB, data tour, harga, dan WhatsApp dipertahankan. |
| B | UI fitur baru tanpa backend | Selesai — calendar year overview + form visibility audit | Homepage hanya menampilkan testimonial card; form review hanya `/testimonials`. Calendar memakai mini calendar kiri dan year overview kanan: X=tanggal, Y=bulan, main card hanya tahun. |
| C1 | Integrasi detail tour | Menunggu persetujuan Fase B | Data statis; tidak perlu Neon. |
| C2 | Integrasi kalender | Menunggu UI kalender | Setup Neon hanya saat fitur ini siap diintegrasikan. |
| C3 | Integrasi testimonials | Menunggu UI review | Gunakan Neon yang sama; Telegram setelah credential siap. |
| C4 | Media dan polish | Menunggu Fase B | Asset final dan polish tambahan hanya jika dibutuhkan. |
| D | Release verification | Terakhir | Build, lint, smoke test, Preview Vercel, production. |

 - **Fase B checkpoint:** B1 kalender dummy selesai; B2 form review local state selesai; B3 detail tour memakai locale/data statis yang tersedia dan mempertahankan slug, harga, itinerary, gallery, serta WhatsApp; B4 ditetapkan foto-only.
 - Build terakhir lolos setelah B2. Smoke test detail `/tours/ubud-tour` menemukan judul Ubud, empat stop itinerary, foto, dan WhatsApp booking. Smoke test `/gallery` menemukan 114 image dan 0 video.
 - Tidak ada Neon, Drizzle, API, Telegram, webhook, credential, atau deploy ditambahkan selama Fase B.
 - Fase C1 menunggu persetujuan pengguna atas UI Fase B.

 - **Audit light-only:** tombol theme di Navbar, `ThemeProvider`, `src/lib/theme.tsx`, token dark, selector `data-theme`, dan dark override CSS dihapus. Language dan currency toggle tetap.
 - **Audit review avatar:** form menyediakan lima avatar emoji preset; review pending menyimpan `avatarId`, nama, rating, comment, dan status lokal `pending`. Card/modal testimonial memakai `AvatarVisual`; review lama tetap memakai foto profile, review preset memakai avatar pilihan. `Read full review` tetap dipertahankan.
 - Build `npm run build` lolos. Smoke test memastikan tidak ada theme toggle, lima pilihan avatar, input putih dengan teks `rgb(17, 17, 17)`, dan review tersimpan dengan `avatarId: "sun"`.

 - Form review kini hanya dirender dengan `showForm` di `src/app/testimonials/page.tsx`; homepage tidak merender form.
 - Calendar dibangun ulang: mini calendar kiri, Ask about this date card, detail booking card, dan main year overview kanan. Main card hanya menampilkan tahun; bulan berada di sumbu Y dan tanggal di sumbu X.
 - Tanggal demo booked menampilkan nama dan tour di grid; klik tanggal booked menampilkan detail `already booked`, nama, dan tour. Tanggal available mengaktifkan inquiry WhatsApp.
 - Build `npm run build` lolos. Smoke test memastikan homepage tanpa form, `/testimonials` dengan form dan lima avatar, kalender year overview 12 baris bulan, serta detail booking Alex/Ubud Tour.

 - **Audit kalender scroll dan seleksi silang:** main grid menampilkan sekitar 7 hari sekaligus dengan scroll horizontal; body grid dibatasi tinggi 390px agar sekitar 5 bulan tampak dan sisanya digulir vertikal. Cell diperbesar menjadi lebar minimum 110px dan tinggi 64px.
 - Pemilihan tanggal dari main grid mengubah bulan mini calendar ke bulan sama dan menyalakan tanggal terkait; pemilihan dari mini calendar memilih cell main grid. Booked selected memakai merah terang, booked lain tetap merah transparan.
 - Build lolos. Smoke `/calendar` membuktikan main card heading `2026`, seleksi January 5 sinkron dengan mini calendar dan menampilkan Alex/Ubud Tour, seleksi March 10 sinkron dan mengaktifkan WhatsApp.

 - **Fix laporan error kalender:** header nomor tanggal dan body cell kini memakai template kolom tetap identik (`110px` label bulan + 31 kolom `110px`) dalam satu horizontal scroller. Smoke ukur DOM: header tanggal 1 dan cell tanggal 1 punya posisi X sama (`delta: 0`); scroll horizontal dan vertikal aktif.
 - Tambah `suppressHydrationWarning` di `<body>` karena pesan pengguna menunjukkan atribut `data-new-gr-c-s-check-loaded` dan `data-gr-ext-installed` disisipkan ekstensi browser sebelum hydration. Ini menekan warning pada elemen body saja; tidak mematikan hydration komponen.
 - `npm run build` lolos; `/calendar` production smoke menampilkan heading tahun `2026`, scroll dua arah, dan kolom header/cell sejajar.

 - **Audit ulang kalender:** horizontal scroll kini satu saja untuk header tanggal dan seluruh body row; vertical scroll hanya berada pada daftar bulan dan tidak memiliki horizontal scroll kedua. Header serta cell memakai lebar kolom identik.
 - Navigasi tahun memakai rentang tahun berjalan sampai dua tahun ke depan; tombol maju/nonaktif mengikuti batas tersebut. Jumlah tanggal mengikuti kalender asli: tanggal invalid menjadi ruang kosong non-interaktif, termasuk Februari non-leap year; leap year tetap menyediakan tanggal 29.
 - Build lolos. Smoke `/calendar` membuktikan horizontal scroller `1`, vertical scroller `1`, tanggal Februari 30 tidak tersedia, dan navigasi tahun mencapai batas `2028` lalu tombol berikutnya disabled.

 - **Audit lanjutan:** mini-calendar memilih tanggal dan otomatis menggeser main grid agar kolom terpilih terlihat. Bulan memakai sticky left saat tanggal digeser; header tanggal tetap satu scroller dengan seluruh body row. Grid mempunyai kolom hingga tanggal 31; tanggal 31 tersedia pada January dan tidak tersedia pada November.
 - Build lolos. Smoke `/calendar` memastikan tanggal 31 January ada, tanggal 31 November tidak ada, bulan tetap sticky, satu horizontal scroller aktif, dan klik mini-calendar November 10 menggeser main grid ke kolom terpilih.


 ## Hasil Fase 0 — Audit baseline

 **Status:** selesai. Tidak ada kode aplikasi yang diubah.

 ### Struktur aktual
 - Next.js App Router memakai `src/app/`; route aktif hanya `/` dan fallback `/_not-found`.
 - Homepage merender `Navbar`, `Hero`, `WeatherWidget`, `Destinations`, `TourPackages`, `Gallery`, `Testimonials`, `About`, `Contact`, dan `Footer`.
 - Belum ada route `/about`, `/tours/[slug]`, `/calendar`, atau `src/app/api/`.
 - Belum ada `src/data/tours.ts`, `src/lib/db/`, schema Drizzle, migrasi, atau endpoint Neon/Telegram.

 ### Fungsi lama yang terdeteksi
 - Bahasa EN/RU melalui `src/lib/i18n.tsx`; provider memakai data `public/locales/en/common.json`.
 - Mata uang USD/RUB melalui `src/lib/currency.tsx`, kurs live dengan cache localStorage dan fallback.
 - Tour statis berada di `common.json`: 8 paket, masing-masing 1 opsi harga; komponen memakai harga dan label dari data tersebut.
 - Gallery berisi 25 gambar dan 13 video; seluruh asset yang dirujuk ditemukan di `public/`.
 - Booking WhatsApp ada pada Hero dan card tour; Contact juga menyediakan WhatsApp dan Telegram.
 - Weather memanggil OpenWeather melalui `NEXT_PUBLIC_OPENWEATHER_KEY`, dengan fallback cuaca lokal saat key/API tidak tersedia.
 - Navbar masih memiliki `Destinations`; belum memiliki link Calendar dan route baru.

 ### Gap terhadap target redesign
 - Target menempatkan data tour pada TypeScript terstruktur, tetapi data aktual masih berada di JSON translation.
 - Target membutuhkan route mandiri About, detail tour, Calendar, API testimonials, API booked dates, dan webhook Telegram; semuanya belum ada.
 - Target desain memakai lime `#AEEA00`, sedangkan Tailwind aktual masih mendefinisikan `primary` navy `#0A1F44` dan token lama lain.
 - Beberapa UI memiliki teks hardcoded bahasa Inggris, misalnya deskripsi Destinations dan feature labels About; ini harus diperbaiki saat Fase A.
 - Target meminta Inter Variable, sedangkan CSS aktual mengimpor Outfit dan Cormorant Garamond.
 - `tsconfig.json` memakai `strict: false`; target workflow menyebut strict TypeScript. Jangan mengubah ini di audit; keputusan migrasi masuk tahap teknis terpisah.
 - `.env.local` berisi credential OpenWeather. Nilai tidak dicatat di dokumen dan tidak boleh masuk commit.

 ### Verifikasi baseline
 - `npm run build` **lolos** pada Next.js 15.5.18.
 - Hasil build: route `/` static, First Load JS 171 kB.
 - Warning non-blocking: database Browserslist berumur 6 bulan dan menyarankan `npx update-browserslist-db@latest`.
 - Dependency Neon/Drizzle belum terpasang; ini sesuai keputusan UI-first dan bukan blocker Fase A.

 ### Rekomendasi checkpoint
 Fase 0 selesai. Fase A dapat dimulai dengan UI redesign utama. Langkah awal Fase A sebaiknya kontrak visual dan shell homepage/navbar, tanpa menambahkan backend atau konfigurasi Neon/Telegram.
 ## Catatan sesi

 - **Fase A checkpoint 1:** Token Tailwind global diperbarui dari palette navy/gold lama ke token acuan lime `#AEEA00`, hover/tint, ink, muted, border, surface, neutral, dan error. Belum ada backend atau konfigurasi eksternal.
 - Verifikasi checkpoint: `npm run build` **lolos**; route `/` static; First Load JS 171 kB. Warning Browserslist tetap non-blocking.
 - Langkah berikut: inspeksi visual lokal lalu ubah Navbar/Hero. Jangan lanjut ke fitur baru atau backend.

 - **Fase A checkpoint 2:** Navbar sekarang menghapus `Destinations`, memakai pill navigation, token lime, dan tetap mempertahankan language/currency toggle serta scroll anchor lama. Hero sekarang memakai komposisi editorial left-aligned, gradient overlay, headline besar, dan CTA pill lime/white.
 - Verifikasi checkpoint: `npm run build` **lolos**; route `/` static; First Load JS 171 kB. Warning Browserslist tetap non-blocking.
 - Belum ditambahkan route baru, API, Neon, Telegram, atau database. Website live belum disentuh karena tidak ada deploy/push.
 - Langkah berikut: review visual lokal/checkpoint pengguna sebelum mengubah section homepage lain.

 - **Fase A checkpoint 3:** `Destinations` dihapus dari `src/app/page.tsx` sesuai spesifikasi navbar/struktur baru. `TourPackages` memakai background neutral, card `rounded-2xl`, token border/muted, heading sans, dan CTA lime dengan teks gelap; data tour, harga, currency, dan WhatsApp tidak diubah.
 - Verifikasi build: `npm run build` **lolos**; route `/` static; First Load JS 171 kB.
 - Smoke test lokal `http://localhost:3000/`: route tetap `/`; `Destinations` tidak tampil; tour section tampil; toggle currency berubah USD → RUB; toggle language berubah RU → EN dan label UI ikut berubah.
 - Tidak ada backend, Neon, Telegram, API, atau deploy. Langkah berikut: redesign visual About, Contact, Gallery, dan Testimonials secara bertahap.

 - **Fase A checkpoint 4:** About memakai whitespace lebih luas, card image `rounded-2xl`, token neutral/lime, heading sans, eyebrow bilingual, dan feature cards bilingual. Contact memakai surface dark, aksen lime, CTA pill, serta eyebrow bilingual.
 - Smoke test lokal: konten About dan Contact tampil dalam bahasa Inggris setelah toggle RU → EN; `Destinations` tetap tidak tampil; link WhatsApp dan Telegram tetap tersedia.
 - Tidak ada route baru, backend, Neon, Telegram webhook, atau konfigurasi deployment.
 - Build `npm run build` lolos penuh; route `/` static; First Load JS 171 kB. Warning Browserslist tetap non-blocking.
 - **Fase A checkpoint 5:** Gallery memakai background neutral, header rata kiri, heading sans, label uppercase, dan video panel dark rounded. Testimonials memakai background putih, card neutral rounded, typography sans, kontrol carousel lime/light, quote/avatar/read-more styling.
 - Smoke test lokal: Gallery dan Testimonials tampil; modal review terbuka; toggle EN → RU menampilkan `Галерея` dan `Отзывы Наших Гостей`, lalu kembali ke EN. Carousel controls tetap tersedia.
 - Data gallery, video, testimonial, carousel auto-advance, modal review, dan interaksi lama tidak diubah. Tidak ada backend, Neon, Telegram webhook, atau deploy.
 - Langkah berikut: lanjut polish homepage tersisa atau tutup Fase A sebelum masuk Fase B.

 - **Fase A checkpoint 6 — final gate:** audit homepage selesai. Polish aksesibilitas menambahkan `aria-label` pada kontrol carousel Testimonials dan kontrol video Gallery; warna dots Testimonials diselaraskan ke token lime/border.
 - Build final `npm run build` lolos penuh: route `/` static, First Load JS 171 kB. Warning Browserslist tetap non-blocking.
 - Smoke test production build lokal `http://localhost:3002/`: homepage RU memuat Tour, Gallery, Testimonials, Contact, WhatsApp, dan Telegram; toggle RU → EN berhasil; USD → RUB berhasil; `Destinations` tetap tidak tampil; modal review terbuka; carousel testimonial berpindah.
 - Fase A gate lolos: UI homepage dapat dibuka, fungsi lama tetap berjalan, tidak ada backend/Neon/API/webhook/deploy.
 - **Fase A ditutup. Fase B siap dimulai:** UI kalender dummy, form review lokal, detail tour statis, dan media spotlight/photo strip.

 - **Koreksi Fase A checkpoint 1:** theme provider memakai dark sebagai default, light/dark toggle tersedia di Navbar, pilihan tema tersimpan di localStorage, dan icon header/metadata memakai `/img/Icon.svg`.
 - `npm run build` lolos; route `/` static; First Load JS 171 kB. Smoke test production build lokal memastikan default theme `dark`, icon lokal ter-render, dan toggle `light` berhasil.
 - User meminta perubahan besar pada layout/route homepage dan menu; checkpoint Fase A sebelumnya dinyatakan perlu direvisi. Fase B tidak dimulai.
 - Aset video yang ditemukan adalah `public/videos/Gallery_Video.mp4`; nama `.webm` yang disebut user tidak ditemukan pada audit ini. Homepage spotlight memakai asset yang ada sampai koreksi selanjutnya, tanpa mengubah asset.

 - **Koreksi Fase A checkpoint 3:** detail tour memiliki harga/currency dan WhatsApp booking memakai data lama; card tour mengarah ke `/tours/[slug]`.
 - Contact page memakai form lokal dengan state submit preview; tidak ada API atau penyimpanan produksi.
 - Build `npm run build` lolos: 9 route berhasil dibuat; smoke test production lokal `http://localhost:3007/` membuka `/`, `/tours`, `/tours/ubud-tour`, `/testimonials`, `/gallery`, `/about`, dan `/contact` tanpa application error. Shared Navbar dan Footer tampil di semua route.
 - Fase B belum dimulai. Tidak ada Neon, database, API, Telegram, webhook, atau deploy.

 - **Visual bugfix checkpoint 4:** Navbar memakai surface/border CSS variables, sehingga dark mode tidak lagi putih dan teks tetap terbaca pada posisi atas maupun setelah scroll. Homepage memakai shell tanpa `pt-24` agar Hero tidak meninggalkan celah putih di atas.
 - Video spotlight homepage memakai rasio portrait `9:16`, sesuai kebutuhan layout mobile.
 - Tour cards, destination chips, pricing rows, divider, dan detail booking memakai token `surface`, `neutral`, `foreground`, `muted`, serta `border`; dark mode tidak memakai card putih mencolok.
 - Icon Navbar/Footer diperbesar dan tidak lagi berada dalam lingkaran atau wrapper visual.
 - Detail `/tours/[slug]` sekarang mengikuti struktur referensi: gallery, About this tour, Itinerary, Includes/Excludes, sticky pricing card, currency, dan WhatsApp.
 - `npm run build` lolos. Smoke test Chromium lokal `http://localhost:3009/`: dark mode menghasilkan Navbar surface gelap, teks terang, video rasio `0.56` (9:16), Hero mulai dari `top: 0`, dan detail Ubud memuat About/Itinerary. Light mode menghasilkan Navbar surface putih dan teks gelap.

 - **User UI checkpoint 5:** Klarifikasi diterapkan: halaman detail tour memang sudah ada, tetapi card sekarang memiliki tombol visual `View Details`/`Подробнее` yang jelas dan mengarah ke `/tours/[slug]`.
 - Detail tour tetap UI statis tanpa backend, mengikuti pola referensi `tourtravelinbali.com`: gallery, About this tour, Itinerary, Includes/Excludes, sticky booking card, pricing, currency, dan WhatsApp. Data lama dipertahankan; teks contoh dipakai hanya untuk data itinerary yang belum tersedia.
 - Hero menampilkan tiga trust points bilingual: `Since 2006`, `Licensed Russian Guidelines`, `24/7 Service` / `С 2006 года`, `Лицензированные русскоязычные гиды`, `Сервис 24/7`.
 - Build `npm run build` lolos. Smoke test `http://localhost:3010/` menemukan tiga link `Подробнее` menuju detail Ubud/Karangasem/Kintamani; route Ubud memuat About, Itinerary, dan Includes. Bahasa Rusia menampilkan `С 2006 года`.
 - Fase B tidak dimulai.

 - **User UI checkpoint 6:** Hero menampilkan ikon Trophy untuk `Since 2006`, badge/check icon untuk `Licensed Russian Guidelines`, dan headset untuk `24/7 Service`. Trust points tampil di baris/stack terpisah di bawah Explore Tours dan WhatsApp Booking.
 - Build `npm run build` lolos. Smoke test production lokal `http://localhost:3011/` memastikan kedua CTA muncul sebelum tiga ikon, semua label RU tampil, dan pada viewport 390px trust points berada di bawah CTA dengan gap 28px.
 - Fase B tetap menunggu persetujuan eksplisit.

 - **User UI checkpoint 7:** Video spotlight homepage diperkecil ke `max-w-[260px]` mobile dan `max-w-[280px]` desktop, rasio tetap `9:16`.
 - Label `Videos` dihapus. Judul tetap `See It Yourself` / `Увидьте всё сами`.
 - Copy rental diganti menjadi promosi pengalaman tur Bali: hidden waterfalls, sacred temples, rice terraces, coastal roads, local stories, dan Russian-speaking guide; EN/RU tersedia.
 - Build `npm run build` lolos. Smoke test `http://localhost:3012/` memastikan video lebar 280px, rasio `0.56`, teks rental dan Videos hilang, serta copy RU tidak memuat konteks rental.
 - Fase B belum dimulai.

 - **User UI checkpoint 8:** Nama destinasi seperti Ulu Petanu Waterfall, Rice Terrace Tegallalang, Holy Water Temple, dan Coffee Plantation dihapus dari semua card Tour Packages pada homepage dan `/tours`. Card sekarang fokus pada foto, judul, View Details, pricing, dan booking.
 - Destination stops tetap berasal dari data lama dan ditampilkan pada halaman detail `/tours/[slug]` melalui bagian Itinerary.
 - Footer sekarang memakai surface theme-aware yang sama dengan Navbar: light mode putih, dark mode surface gelap. Text, border, dan social controls ikut token theme.
 - Build `npm run build` lolos. Smoke test `http://localhost:3014/` membuktikan card tidak memuat nama destinasi; dark dan light mode menghasilkan background Footer dan Navbar yang sama.
 - Fase B belum dimulai.

 - **User UI checkpoint 9:** Background Navbar/header dan Footer dikunci ke `#010736` pada kedua theme. Isi halaman tetap berubah mengikuti dark/light mode.
 - Card Tour Packages dikunci ke `#F5F0E6` dengan border hangat `#d8cdbb`.
 - Build `npm run build` lolos. Smoke test `http://localhost:3015/` menghasilkan `rgb(1, 7, 54)` untuk Navbar/Footer pada dark dan light, serta `rgb(245, 240, 230)` untuk card.
 - Fase B belum dimulai.

 - **User UI checkpoint 10:** Logo header dan Footer diganti ke `/img/Darkmode_icon.svg`; teks brand duplikat dihilangkan. Alt text tetap `Gidna Bali Robin` untuk aksesibilitas.
 - Ukuran logo: header `144×40px`, Footer `192×80px`; keduanya terlihat dan SVG ter-load.
 - Build `npm run build` lolos. Smoke test `http://localhost:3016/` mengonfirmasi aset baru loaded dan terlihat di kedua lokasi.
 - Fase B belum dimulai.

 - **User UI checkpoint 11:** Header dan Footer diganti ke `/img/Logo.svg`.
 - Background solid `#F0EDE9` pada path pertama Logo.svg dihapus; bentuk logo vector dan warna internal tetap dipertahankan. SVG tidak memakai `<image>` raster.
 - Ukuran logo: Header `40×40px`, Footer `80×80px`; aset berhasil dimuat dan tidak pecah karena tetap vector.
 - Build `npm run build` lolos. Smoke test `http://localhost:3017/` mengonfirmasi kedua logo memakai `Logo.svg` dan loaded.
 - Fase B belum dimulai.

 - **User UI checkpoint 12:** Section `See It Yourself` di `src/components/HomeSpotlight.tsx` sekarang memakai `bg-white`, sama dengan section `What Our Guests Say` di `src/components/Testimonials.tsx`.
 - Pada dark mode, keduanya dirender sebagai `rgb(17, 17, 17)` melalui theme override; pada light mode keduanya `rgb(255, 255, 255)`.
 - Build `npm run build` lolos. Smoke test `http://localhost:3018/` memastikan background kedua section sama pada dark dan light.
 - Fase B belum dimulai.

 - **User UI checkpoint 13:** Background card Tour Packages diubah ke `#D3DAD9`; border card memakai `#b8c3c2`.
 - Semua teks card dipaksa hitam pada kedua theme, termasuk judul, View Details, pricing, label, note, dan Book Now.
 - Build `npm run build` lolos. Smoke test `http://localhost:3019/` menghasilkan `rgb(211, 218, 217)` untuk card dan `rgb(0, 0, 0)` untuk teks pada dark serta light mode.
 - Fase B belum dimulai.

 - **User UI checkpoint 14:** Background tombol `View Details` dan setiap pricing option (termasuk `Per Car Max 6 Persons`) dikunci ke putih `#FFFFFF`; teks tetap hitam.
 - Build `npm run build` lolos. Smoke test `http://localhost:3020/` memastikan kedua background `rgb(255, 255, 255)` pada dark dan light mode.

 - **User UI checkpoint 15:** Header halaman `/tours` dengan judul `Explore Bali your way` memakai `/img/TP_Banner.webp` sebagai background, `cover` dan center-cropped.
 - Overlay navy transparan menjaga judul dan label putih tetap terbaca.
 - Build `npm run build` lolos. Smoke test `http://localhost:3021/tours` memastikan URL background memuat `TP_Banner.webp` dan teks berwarna putih.
 - Fase B belum dimulai.

 - **User UI checkpoint 16:** `PageShell` memakai `pt-[73px]`, sama dengan tinggi Navbar aktual, sehingga halaman non-home mulai tepat di bawah Header tanpa gap putih. Homepage tetap tanpa padding agar Hero mulai dari atas.
 - Detail tour `/tours/[slug]` memakai `bg-neutral`, sama dengan background section Tour Packages pada dark/light mode.
 - Ikon toggle diperbaiki: dark aktif menampilkan bulan `☾` untuk aksi pindah ke light; light aktif menampilkan matahari `☼` untuk aksi pindah ke dark.
 - Favicon, shortcut icon, dan Apple icon memakai `/img/Logo.png`.
 - Build `npm run build` lolos. Smoke test semua route memastikan non-home `firstTop` sama dengan `navBottom` (`73px`), detail dark `rgb(27, 27, 27)`, light `rgb(245, 245, 245)`, dan favicon `/img/Logo.png`.
 - Fase B belum dimulai.

 - **User UI checkpoint 17:** Video `See It Yourself` memakai `autoPlay`, `muted`, `loop`, `controls`, dan ref playback request; mulai tanpa suara dan kontrol native menyediakan volume.
 - Foto utama dan thumbnail detail tour sekarang tombol yang membuka fullscreen dark overlay; tombol close tersedia EN/RU dengan accessible labels.
 - Itinerary detail memakai connector vertikal antar nomor, mengikuti referensi yang menautkan stop berurutan.
 - Teks `text-muted` dark mode dinaikkan ke `#c2c2c2`; berlaku pada detail, About, Spotlight, dan copy muted lain seperti “Handpicked experiences…”.
 - Build `npm run build` lolos. Smoke test `http://localhost:3024/` memastikan video autoplay/muted/controls, modal foto membuka gambar, empat stop itinerary punya tiga connector, dan muted text detail dark `rgb(194, 194, 194)`.
 - Fase B belum dimulai.
 - Fase B belum dimulai.

- **2026-11-21:** `progress.md` dipindahkan dari root ke `docs/progress.md`; instruksi umum diarahkan lewat root `AGENTS.md`. Belum ada tahap redesign yang dieksekusi dalam sesi ini.

 ## Model urutan yang disepakati

 Redesign memakai pendekatan **UI-first, feature-by-feature**. Jangan menyiapkan Neon, Telegram, API, atau konfigurasi eksternal sebelum fitur yang membutuhkannya memasuki tahap integrasi.

 ### Fase A — UI redesign tanpa fungsi baru
 1. Audit baseline dan petakan komponen/asset/data lama.
 2. Ubah struktur visual, layout, navigasi, typography, warna, responsive behavior, dan konten tampilan sesuai desain.
 3. Pertahankan fungsi lama yang masih ada: bahasa EN/RU, mata uang USD/RUB, WhatsApp, gallery, testimonials, dan data tour.
 4. Jangan menambahkan kalender aktif, API review, database, Telegram, atau login admin.
 5. **Gate:** seluruh UI baru dapat dibuka; fungsi lama tidak rusak; build dan smoke test lolos.

### Fase B — UI halaman/komponen fitur baru
1. Buat tampilan kalender dengan data dummy atau state lokal sementara.
2. Buat tampilan form review dengan state lokal sementara.
3. Buat detail tour dinamis dari data statis yang sudah disiapkan.
4. Pertahankan dan poles photo strip/gallery foto; tidak menambah atau menampilkan video pada B4.
5. **Gate:** tampilan dan alur interaksi terbukti sebelum backend dipasang.

 - **Fase B1:** route `/calendar` ditambahkan dengan kalender bulanan dummy. Hari 7, 14, dan 21 tiap bulan menjadi booked demo; tanggal available dapat dipilih dan membentuk pesan WhatsApp berisi tanggal. Tidak ada database/API/Telegram.
 - Navbar mendapat link Calendar. Label kalender dan status available/booked bilingual EN/RU.
 - Build lolos; smoke test `http://localhost:3025/calendar` memastikan route, bulan berikutnya, tanggal selectable, link WhatsApp, dan toggle EN/RU.
 - B4 sesuai arahan pengguna: gallery foto saja, tanpa video.


 - **Fase B2:** Form review ditambahkan di bawah testimonials. Field nama, negara/bahasa, rating 1–5, dan pesan memakai state lokal serta validasi required; submit menampilkan status sukses demo tanpa API/database.
 - Build lolos. Smoke test `/testimonials` mengisi nama, pesan, rating, submit, dan memverifikasi status sukses; label tampil dalam RU.
 - B4 dipersempit sesuai arahan pengguna menjadi gallery foto saja. Route `/gallery` sudah memanggil `Gallery showVideos={false}`; tidak ada video baru ditambahkan pada B4. Video Spotlight homepage Fase A tetap tidak diubah.
 ### Fase C — Integrasi per fitur, bukan sekaligus
 
 #### Fitur kalender
 1. Setelah UI kalender disetujui, pengguna membuat project Neon dan menyiapkan `DATABASE_URL` secara manual.
 2. Agent menambahkan schema Drizzle, migrasi, endpoint booked dates, lalu menghubungkan UI kalender.
 3. Setelah itu pengguna membuat bot Telegram, mengambil chat ID, dan memasang environment variables.
 4. Agent menambahkan webhook `/book`, `/unbook`, dan `/status`.
 5. **Gate:** kalender membaca database; webhook hanya menerima admin valid; tanggal tampil benar.

 #### Fitur testimonials
 1. Setelah UI form review disetujui, gunakan Neon yang sudah ada; jangan membuat database kedua.
 2. Agent menambahkan schema/API jika belum ada, validasi input, status `pending`, dan koneksi form.
 3. Tambahkan notifikasi Telegram setelah kredensial Telegram tersedia.
 4. **Gate:** validasi, penyimpanan, status pending, dan notifikasi teruji.

 #### Fitur detail tour
 1. Gunakan data statis lokal; tidak perlu Neon.
 2. Hubungkan route dinamis, itinerary, pricing, included/excluded, currency, dan WhatsApp.
 3. **Gate:** semua slug dan harga lama tetap valid.

 #### Fitur media dan polish
 1. Masukkan video final setelah asset tersedia.
 2. Atur poster, `preload="none"`, ukuran, dan responsive behavior.
 3. **Gate:** video tidak terunduh otomatis; gallery tetap berjalan.

 ### Fase D — Release
 1. Jalankan verifikasi build/lint dan smoke test seluruh route.
 2. Uji Preview Vercel sebelum production.
 3. Deploy production hanya setelah semua gate selesai.

 Konfigurasi manual dilakukan tepat sebelum integrasi fitur yang memerlukannya, bukan pada awal redesign. UI kalender boleh dibuat lebih dahulu tanpa Neon; Neon baru disiapkan saat Fase C kalender dimulai.

## Checkpoint 2026-11-27 — Calendar & testimonials UI

- `/calendar`: header tanggal dan semua cell memakai satu horizontal/vertical scroll; label bulan sticky; tinggi main card mengikuti kolom kiri lewat `ResizeObserver` (smoke: 711px vs 711px); tahun tersedia dari tahun berjalan sampai dua tahun ke depan; jumlah tanggal mengikuti kalender asli; booked transparan dan booked terpilih merah terang.
- `/testimonials`: memakai `public/img/Avatar/avatar-1.webp` sampai `avatar-10.webp`; dua avatar tampil awal, tombol membuka sepuluh avatar; nama, rating, comment, dan avatar wajib sebelum submit.
- Verifikasi: `npm run build` lulus; production smoke pada port 3039 lulus; form submit awal disabled dan calendar memiliki satu scroller.
- Tidak ada Neon, Telegram, API, credential, deploy, atau perubahan akun eksternal.

## Checkpoint audit 2026-11-27 — Calendar month scroll & contact form

- Mini calendar kini mengatur `scrollTop` berdasarkan bulan dan `scrollLeft` berdasarkan tanggal; smoke klik `2026-11-1` menghasilkan `scrollTop: 291` dan tanggal terpilih November.
- `/contact` form kini memakai nama, email, pilihan WhatsApp/Telegram, dan pesan; submit membuka kanal pilihan dengan format greeting dwibahasa (`Hello Robin, I am ...` / `Здравствуйте, Робин, меня зовут ...`), email, lalu pesan.
- Verifikasi: `npm run build` lulus; production smoke port 3040 memeriksa form dan calendar month scroll.
- Tidak ada API, database, Telegram bot backend, credential, atau deploy ditambahkan; link tetap memakai WhatsApp/Telegram client URL.

## Checkpoint audit 2026-11-27 — Preferences menu & tour currency

- Navbar mengganti toggle terpisah menjadi popover `Preferences`/`Настройки` dengan ikon `Settings2`; menu berisi pilihan bahasa EN/RU dan currency USD/RUB dengan indikator aktif.
- Detail tour kini memformat harga memakai `Intl.NumberFormat`: USD menampilkan `$`, RUB mengalikan `priceUSD` dengan kurs live/fallback dan menampilkan `₽` serta kurs.
- Root provider dipakai tunggal; provider ganda di `PageShell` dihapus agar pilihan currency Navbar dan harga detail tour memakai state sama.
- Verifikasi: `npm run build` lulus; smoke port 3042 menghasilkan `6 160 ₽`, kurs `1 USD = 82.1 ₽`, dan popover aktif.
- Referensi visual: popover mengikuti pola menu Settings putudio.dev; nama disesuaikan menjadi Preferences, tanpa menambah dark mode/sound yang tidak diminta.

## Checkpoint 2026-11-27 — Fase C kalender menunggu Neon

- Roadmap berikut: integrasi kalender dengan Neon PostgreSQL.
- `DATABASE_URL` belum tersedia di `.env.local`; tidak membuat schema, migration, atau endpoint sebelum pengguna menyiapkan project Neon dan memasang secret secara lokal.
- Belum ada perubahan kode; build dan smoke test tidak dijalankan untuk fase ini.
- Langkah lanjut setelah prasyarat tersedia: integrasi schema/migration dan endpoint kalender, lalu build serta smoke test.

## Checkpoint 2026-11-27 — Fase C kalender: Neon database

- `DATABASE_URL` lokal terdeteksi tanpa menampilkan nilainya.
- Dependency `@neondatabase/serverless`, `drizzle-orm`, `drizzle-kit`, dan `dotenv` dipasang.
- Schema Drizzle dibuat di `src/lib/db/schema.ts` untuk `booked_dates` dan `testimonials`; migration `drizzle/0000_mighty_veda.sql` dibuat dan berhasil diterapkan ke Neon.
- Endpoint publik `GET /api/booked-dates?from=YYYY-MM-DD&to=YYYY-MM-DD` dibuat dengan validasi tanggal dan hanya mengembalikan status `booked`.
- `/calendar` membaca booked dates dari endpoint; demo bookings lama tetap dipertahankan sebagai fallback visual.
- Verifikasi: `npm run build` lulus; smoke port 3043 mengembalikan `200 {"dates":[]}` untuk range valid dan `400` untuk input invalid.
- Telegram bot belum disentuh; penulisan booked dates tetap menunggu tahap webhook Telegram.

## Checkpoint 2026-11-27 — Telegram webhook calendar

- Route `POST /api/telegram-webhook` dibuat dengan validasi `TELEGRAM_WEBHOOK_SECRET` dan pencocokan `TELEGRAM_ADMIN_CHAT_ID` sebelum command diproses.
- Command tersedia: `/book YYYY-MM-DD`, `/book YYYY-MM-DD YYYY-MM-DD`, `/unbook YYYY-MM-DD`, `/status`, dan `/help`.
- `/book` memvalidasi tanggal nyata, membatasi rentang maksimal 366 hari, menghapus row global lama lalu insert status `booked`; `/unbook` menghapus tanggal global; `/status` membaca bulan berjalan; semua reply dikirim melalui Telegram Bot API.
- Calendar tidak lagi memakai demo booking; hanya tanggal `booked` dari Neon yang ditampilkan.
- Migration `drizzle/0001_gifted_blue_blade.sql` menambahkan CHECK status `booked|blocked|available` dan berhasil diterapkan.
- Verifikasi: `npm run build` lulus; webhook tanpa secret Telegram mengembalikan `503 Telegram is not configured`, sesuai konfigurasi lokal saat ini.
- Manual tersisa: buat bot via `@BotFather`, dapatkan `TELEGRAM_BOT_TOKEN` dan `TELEGRAM_ADMIN_CHAT_ID`, buat `TELEGRAM_WEBHOOK_SECRET`, pasang tiga secret di `.env.local`/Vercel, lalu daftarkan webhook pada domain production.

## Checkpoint 2026-11-29 — Webhook Telegram ditunda sampai deploy

- `getWebhookInfo` menunjukkan `url: ""`; webhook belum didaftarkan dan ini benar sebelum production aktif.
- `pending_update_count` boleh tetap antre; Telegram akan mengirim update setelah webhook production didaftarkan.
- Saat deploy nanti: pasang tiga secret Telegram di Vercel, deploy production, jalankan `setWebhook` ke `https://<domain>/api/telegram-webhook`, lalu cek `getWebhookInfo` dan `last_error_message`.
- Langkah kode berikut: integrasi API testimonials ke Neon. Jangan membuat webhook atau database kedua.

## Checkpoint 2026-11-29 — Testimonials Neon

- `GET /api/testimonials` hanya mengembalikan review berstatus `approved`.
- `POST /api/testimonials` memvalidasi nama, rating 1–5, isi review, dan bahasa `en|ru`; review baru disimpan sebagai `pending`.
- Form `/testimonials` tidak lagi memakai `localStorage`; submit masuk ke Neon dan menampilkan pesan menunggu moderasi.
- Review approved dari Neon ikut tampil di carousel; bahasa mengikuti locale review.
- Migration `drizzle/0002_many_owl.sql` menambahkan kolom `testimonials.language` default `en` dan berhasil diterapkan.
- Verifikasi: `npm run build` lulus. Smoke API: GET `200`; JSON invalid `400`; nama kosong `400`; bahasa invalid `400`.
- Moderasi belum punya dashboard web; approval harus dilakukan melalui Neon SQL atau tool admin yang nanti ditentukan. Jangan menampilkan review pending ke publik.

## Checkpoint 2026-11-29 — Moderasi testimonials via Telegram

- Saat review baru masuk, `POST /api/testimonials` menyimpan status `pending` lalu mengirim notifikasi ke `TELEGRAM_ADMIN_CHAT_ID` dengan tombol inline `✅ Approve` dan `❌ Reject`.
- Callback hanya diproses bila berasal dari chat admin dan callback data cocok dengan format internal `review:approve:<id>` atau `review:reject:<id>`.
- Update database memakai syarat status masih `pending`; tombol lama tidak dapat mengubah review yang sudah diproses.
- Setelah keputusan, bot menjawab callback dan menghapus tombol dari pesan Telegram.
- Jika Telegram sedang tidak terkonfigurasi atau pengiriman notifikasi gagal, review tetap tersimpan di Neon; approval tetap bisa dilakukan setelah konfigurasi diperbaiki.
- Verifikasi: `npm run build` lulus. Authenticated Telegram callback belum diuji karena webhook production belum didaftarkan dan secret lokal belum tersedia.

## Checkpoint 2026-11-29 — Setup production menunggu verifikasi akhir

- Pengguna menyatakan langkah setup sebelumnya selesai.
- Saat pengujian akhir, verifikasi Vercel secrets, `getWebhookInfo`, command kalender, notifikasi testimonial, tombol Approve/Reject, dan hasil publik approved.
- Belum ada hasil authenticated end-to-end; jangan tandai integrasi production teruji sebelum smoke test tersebut selesai.

## Checkpoint 2026-11-29 — Smoke final lokal

- Semua secret lokal terdeteksi tanpa menampilkan nilainya.
- `npm run build` lulus.
- `npm run lint` tidak selesai karena `next lint` meminta konfigurasi interaktif; tidak mengubah file.
- Smoke production server lokal: `/api/booked-dates` `200`, `/api/testimonials` `200`, webhook tanpa secret `401 Unauthorized`.
- Telegram `getWebhookInfo`: `ok: true`, `url: ""`, `pending_update_count: 3`, tanpa `last_error_message`. Webhook belum aktif; authenticated end-to-end belum boleh dianggap lulus.
- Tindakan deploy tersisa: daftarkan `setWebhook` pada URL production, lalu jalankan final smoke dari Telegram Ayah.

## Checkpoint 2026-11-29 — Cleaning lokal sebelum release

- Tidak ada deploy, push GitHub, perubahan Vercel, atau registrasi webhook production.
- Cleaning webhook: satu helper `telegramRequest` dipakai untuk semua request Telegram; kontrak command dan callback tetap sama.
- Cleaning testimonials: form menampilkan error submit jaringan/API dalam EN/RU; review approved memakai fallback pesan untuk kedua locale agar tidak blank saat bahasa UI berbeda.
- Schema/API tetap konsisten dengan migration aktif; percobaan avatar database dibatalkan agar tidak menambah migration tanpa kebutuhan release.
- `npx drizzle-kit check` lulus: `Everything's fine`.
- `npm run build` lulus.
- Smoke server lokal read-only: `/api/booked-dates` `200`, `/api/testimonials` `200`, webhook tanpa secret `401 Unauthorized`.
- Authenticated Telegram dan operasi tulis tetap ditahan sampai final release test setelah deploy sesuai keputusan pengguna.

## Checkpoint 2026-11-29 — Locale dipisah per fitur

- `common.json` dipecah menjadi domain files: `general.json`, `home.json`, `tours.json`, `gallery.json`, `calendar.json`, `testimonials.json`, `about.json`, `contact.json`, dan `weather.json`.
- Setiap domain tetap memakai pasangan nilai `en`/`ru`; provider menggabungkan domain sehingga key komponen seperti `t('nav.home')` tidak berubah.
- `common.json` dihapus setelah provider pindah ke file domain.
- `Destinations.tsx` dihapus setelah audit referensi nol. `destinationItems`, locale `destinations`, dan asset destinasi terkait juga tidak lagi direferensikan.
- Validasi JSON domain lulus; `npm run build` lulus.
- Smoke lokal route lulus: `/`, `/tours`, `/gallery`, `/calendar`, `/testimonials`, dan `/api/testimonials` semuanya mengembalikan `200`.
- Tidak ada deploy, push GitHub, perubahan Vercel, atau webhook production.

## Checkpoint 2026-11-29 — WeatherWidget homepage dan musim Bali

- `WeatherWidget` dipasang kembali di homepage sebagai pill compact di dalam Hero; layout utama tidak mendapat section tambahan.
- Popup responsive EN/RU menampilkan musim Bali, bulan musim, humidity, peluang hujan, angin, kondisi laut, rekomendasi aktivitas/travel, tips praktis, waktu update, dan disclaimer keselamatan.
- Musim memakai kalender Bali `Asia/Makassar`: musim kering April–September, musim hujan November–Februari, transisi Maret dan Oktober.
- OpenWeather current endpoint tetap dipakai untuk suhu/kondisi/humidity/angin; forecast endpoint dipakai untuk peluang hujan tiga jam berikutnya jika key tersedia. Fallback lokal tetap menampilkan cuaca dasar.
- Popup dapat ditutup dengan tombol, klik backdrop, atau Escape. Detail tidak menumpuk di Hero.
- Validasi `weather.json` lulus; `npm run build` lulus.
- Uji browser lokal pada `http://localhost:3050/` mobile 390px: widget tampil; popup RU menampilkan musim, humidity, peluang hujan, angin, laut, tips, dan disclaimer.
- Tidak ada deploy, push GitHub, perubahan Vercel, atau webhook production.

## Checkpoint 2026-11-29 — Rekomendasi WeatherWidget mengikuti kondisi

- `What to expect` memakai musim kalender Bali, tidak mengikuti fluktuasi cuaca live.
- `Practical tips` memilih satu saran dengan prioritas hujan/kesempatan hujan ≥50%, angin ≥25 km/jam, humidity ≥75%, lalu default tips panas/cerah.
- `Sea & island trips` mempertahankan peringatan operator tetap; peringatan tambahan aktif saat hujan atau angin melewati threshold. Data OpenWeather tidak dianggap sebagai kondisi laut.
- Teks seluruh state tetap bilingual di `weather.json`.
- Validasi semua 32 key locale EN/RU lulus; `npm run build` lulus.
- Smoke browser lokal mobile `390px`: popup RU menampilkan musim hujan, kondisi live, rekomendasi humidity (79%), serta informasi laut normal karena hujan 39% dan angin 6 km/jam.
- Tidak ada deploy, push GitHub, perubahan Vercel, atau webhook production.

## Checkpoint 2026-11-29 — Preferences auto-close saat ganti bahasa

- `Navbar` sekarang menutup popup Preferences segera setelah pengguna memilih EN atau RU.
- Pergantian bahasa tetap berjalan dan currency selector tidak diubah.
- `npm run build` lulus.
- Uji browser lokal mobile `390px`: popup dibuka dalam RU, tombol `English` dipilih, label berubah ke EN dan popup langsung tertutup (`aria-expanded=false`).
- Tidak ada deploy, push GitHub, perubahan Vercel, atau webhook production.

## Checkpoint 2026-11-29 — Standardisasi Scroll Animation, Carousel Detail Tour, dan Data Tour JSON

- Animasi scroll distandardisasi memakai `ScrollReveal`: saat masuk viewport elemen slide-up halus (`y: 28` ke `y: 0`, fade-in); saat keluar viewport elemen slide-down halus (`y: 0` ke `y: 28`, fade-out). Mendukung `useReducedMotion`.
- `ScrollReveal` diintegrasikan pada `About`, `Contact`, `Gallery`, `TourPackages`, `Testimonials`, `HomeSpotlight`, dan section detail tour. Hover effect kartu tour tetap independen dan tidak bertabrakan dengan animasi scroll.
- Preferences di `Navbar` sekarang otomatis menutup modal/popover saat memilih mata uang (`USD` atau `RUB`), konsisten dengan pilihan bahasa (`selectLanguage`).
- Halaman detail tour (`/tours/[slug]`): grid foto lama diganti satu kartu carousel foto 16:9 dengan tombol previous/next, indikator dots, dan modal zoom foto saat diklik.
- Konten editorial tour (`about`, `stops` beserta deskripsi lokal, `includes`, dan `excludes`) dipisahkan ke `public/locales/en/tour-details.json` bilingual (EN/RU) untuk seluruh 10 paket tour. Mapping ID paket tour ke JSON key (`balisafari-tour` -> `bali-safari`, lainnya strip `-tour`) diverifikasi lengkap.
- `npm run build` lulus (13/13 routes).
- Verifikasi browser lokal headless pada port 3060:
  - Preferences Navbar auto-close saat memilih RUB terbukti (`aria-expanded` beralih dari `true` ke `false`).
  - Carousel tour detail (`/tours/ubud-tour`) navigasi foto dan modal viewer berfungsi.
  - Konten About, Itinerary stops, Includes, Excludes tampil lengkap dalam RU dan berganti ke EN saat switch bahasa.
  - Pemetaan khusus `balisafari-tour` diverifikasi memuat data Safari.
  - Animasi scroll diverifikasi melalui CSS computed style: initial `opacity: 0, y: 28`, saat in-view `opacity: 1, y: 0`, saat scroll keluar `opacity: 0, y: 28`.
- Tidak ada deploy, push GitHub, perubahan Vercel, atau webhook production.

## Checkpoint 2026-11-29 — Kalender Realtime Dinamis

- Kalender dipastikan 100% dinamis: rentang tahun menggunakan `currentYear = new Date().getFullYear()` dan `maxYear = currentYear + 2`. Saat berganti tahun, batas kalender otomatis maju tanpa perlu edit manual.
- Default view kalender diubah agar langsung realtime:
  - Tanggal langsung terpilih otomatis ke hari ini (`new Date().getDate()`, `new Date().getMonth()`).
  - Mini calendar otomatis menandai tanggal hari ini dengan warna aktif.
  - Panel WhatsApp langsung terisi tanggal hari ini dan tombol booking aktif.
  - Grid kalender besar otomatis auto-scroll ke posisi baris bulan dan kolom tanggal hari ini saat halaman dibuka.
- Data tanggal terbooking (`/api/booked-dates`) realtime terhubung ke Neon PostgreSQL.
- `npm run build` sukses. Verifikasi browser lokal port 3060 membuktikan tanggal aktif otomatis hari ini (`2026-11-29`), mini button `29`, dan scroll offset langsung mengarah ke posisi hari ini.
- Tidak ada deploy, push GitHub, perubahan Vercel, atau webhook production.

## Checkpoint 2026-11-29 — Integrasi Domain Hostinger & Penyempurnaan Bot Telegram

- Domain resmi disinkronkan ke `https://www.gidnabalirobin.com` di `src/app/layout.tsx` (metadataBase dan OpenGraph URL).
- Bot Telegram (`src/app/api/telegram-webhook/route.ts`) disempurnakan untuk mempermudah Ayah:
  - **Format Tanggal Fleksibel**: Menerima format `DD-MM-YYYY`, `DD/MM/YYYY`, `DD.MM.YYYY`, maupun `YYYY-MM-DD` (anti salah ketik).
  - **Catatan Pembooking & Tour**: Perintah `/book` sekarang dapat mencatat nama tamu dan nama tour ke kolom `note` database (contoh: `/book 15-12-2026 Ivan - Ubud Tour`).
  - **Menu Cepat Keyboard**: Menyediakan reply keyboard persisten di bawah chat: `[📅 Jadwal Bulan Ini]`, `[🗓️ Kalender]`, `[ℹ️ Bantuan]`.
  - **Inline Calendar Interaktif**: Perintah `/cal` atau tombol kalender memunculkan grid tanggal bulan berjalan di chat Telegram dengan indikator `🔴` untuk tanggal yang sudah terisi. Ayah bisa klik tanggal langsung untuk tandai booked atau unbook.
  - **Status Rinci**: Perintah `/status` atau tombol jadwal menampilkan daftar rapi tanggal beserta nama tamu & tour yang dipesan.
- `npm run build` sukses (13/13 routes).
- Tidak ada deploy, push GitHub, perubahan Vercel, atau webhook production.

## Checkpoint 2026-11-29 — Build-Time Guard Database URL

- Mengatasi error build Vercel `DATABASE_URL is not configured`:
  - `src/lib/db/index.ts` sekarang menggunakan placeholder fallback yang aman pada saat Next.js mengumpulkan page data (`next build`).
  - API routes (`/api/booked-dates`, `/api/testimonials`, `/api/telegram-webhook`) diberi guard agar mengembalikan array kosong / 503 jika database belum dikonfigurasi saat build, mencegah build crash.
- `npm run build` sukses.

## Checkpoint 2026-11-29 — Perbaikan UI Mobile (Home, Kalender, Banner Tur)

- **Home Weather Overlap**: Widget cuaca dipindahkan ke dalam `Hero.tsx` dengan layout responsif:
  - Mobile (`< md`): Tampil sebagai badge rapi di atas judul (`h1`) dengan `pt-24`, mencegah tumpang tindih teks judul.
  - Desktop (`>= md`): Melayang di kanan atas (`md:absolute md:top-28 md:right-8 lg:right-12`).
- **Banner Tur Abu-Abu**: Penyebab bukan karena dibuat GPT atau diblokir browser, melainkan perbedaan huruf besar/kecil (*case-sensitive* Linux Vercel): file asli bernama `TP_banner.webp` (huruf kecil `b`), sedangkan kode memanggil `TP_Banner.webp` (huruf besar `B`), menghasilkan HTTP 404. Sudah diperbaiki menjadi `/img/TP_banner.webp` (HTTP 200).
- **Kalender Mobile**:
  - Mengatasi page blowout (sebelumnya melar hingga 3.810px karena default CSS grid min-width: auto pada child lebar).
  - Ditambahkan `min-w-0`, `max-w-full`, dan `overflow-hidden` pada container grid.
  - Ditambahkan penyesuaian sel hari pada mobile (60px) dan petunjuk geser (`↔ Swipe` / `↔ Листайте`).
  - Lebar body mobile sekarang pas 390px tanpa geser horizontal yang merusak halaman.
- `npm run build` dan verifikasi visual mobile/desktop sukses.

## Checkpoint 2026-11-29 — Fitur Bot Telegram: Book + Ketik Catatan Interaktif

- Menambahkan opsi **"✍️ Book + Ketik Catatan"** dan **"✍️ Ubah Catatan"** pada callback kalender interaktif (`/cal`).
- Menggunakan Telegram `force_reply: true` dengan placeholder ramah pengguna (`Contoh: Cekin Canggu jam 12`).
- Saat admin membalas prompt tersebut di chat Telegram, bot otomatis menyimpan status `booked` dengan catatan yang diketik oleh admin, lalu mengirim konfirmasi.
- Build `npm run build` sukses 100%.

## Checkpoint 2026-11-30 — Penyempurnaan Testimonial (Kalimat Depan & Avatar Inisial)

- **Kutipan Kartu Depan vs Modal Penuh**:
  - Ulasan dari database sekarang diekstrak kalimat pertamanya via `extractFirstSentence()` untuk kutipan di kartu depan (`quote`), menjaga ukuran kartu ringkas dan rapi.
  - Teks ulasan lengkap disimpan di `full` (dipisah paragraf via `splitIntoParagraphs()`), dan hanya ditampilkan saat tombol `Read full review →` ditekan untuk membuka modal.
  - Tombol `Read full review →` hanya muncul jika ulasan memiliki kelanjutan teks/paragraf.
- **Avatar Inisial Huruf (e.g. Putu Dio -> PD)**:
  - Menggantikan pilihan kartun avatar 2D yang kaku dan rawan salah gender/berubah otomatis ke avatar-1.
  - Fungsi `getInitials(name)` menghasilkan inisial dinamis (misal "Putu Dio" -> "PD", "Maria" -> "MA", "Екатерина Качеткова" -> "ЕК").
  - Komponen `AvatarVisual` menampilkan badge inisial berlatar gelap elegan dengan teks aksen `primary` (#AEEA00). Ulasan awal dengan foto tamu asli (`/img/TsProfile/`) tetap menampilkan foto aslinya.
  - Form ulasan disederhanakan: pemilih avatar dihapus sehingga form lebih ringkas dan cepat diisi; preview inisial langsung muncul di sebelah input nama saat diketik.
- Verifikasi build: `npx tsc --noEmit` dan `npm run build` berhasil 100%.

## Checkpoint 2026-11-30 — Preview Testimonial Adaptif

- `extractFirstSentence()` sekarang membuat preview berdasarkan makna dan panjang teks:
  - Kalimat informatif (minimal 45 karakter dan 8 kata) tampil sendiri.
  - Kalimat pendek digabung dengan kalimat berikutnya sampai cukup informatif, maksimal 3 kalimat.
  - Preview dibatasi sekitar 160 karakter dan dipotong di batas kata dengan `...` bila perlu.
  - Review lengkap tetap tidak berubah di modal `Read full review`.
- Review lama di database tidak perlu diedit atau dimigrasikan; aturan baru diterapkan saat render.
- `npm run build` berhasil.

## Checkpoint 2026-12-03 — Jarak Antar Booking di `/status`

- Daftar booking pada balasan `/status` sekarang dipisahkan dua newline agar setiap tanggal dan catatannya terbaca sebagai blok terpisah.
- Verifikasi `npm run build` berhasil.

## Checkpoint 2026-12-03 — Pemilih Bulan dan Tahun Jadwal Telegram

- `/status` sekarang menampilkan keyboard pilihan tahun dan bulan sebelum mengambil data booking.
- Tombol `📅 Jadwal Bulan Ini` juga membuka pilihan yang sama.
- Tahun dapat digeser ke tahun sebelumnya/berikutnya, lalu bulan dipilih dari 12 tombol.
- Hasil status menampilkan booking sesuai bulan dan tahun yang dipilih, dengan jarak antar booking tetap dipertahankan.
- Tombol `🔙 Pilih bulan lain` tersedia setelah hasil tampil.
- Verifikasi `npm run build` berhasil.

## Checkpoint 2026-12-13 — Hapus data testimonial statis

- `Testimonials.tsx` tidak lagi membaca atau menggabungkan `testimonialItems` dari `testimonials.json`; daftar review hanya berasal dari `/api/testimonials` dan review approved di Neon.
- Saat belum ada review approved, komponen menampilkan pesan bilingual dan tetap merender form review pada `/testimonials`; carousel tidak mengakses item kosong dan tidak membuat timer modulo nol.
- Locale menambahkan `testimonials.empty` untuk state kosong.
- Verifikasi `npm run build` berhasil. Warning Browserslist tetap non-blocking.
