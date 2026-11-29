# Instruksi Agent

Sebelum menjawab atau mengubah repository:

1. Baca `docs/progress.md` untuk status lintas agent dan konteks sesi.
2. Baca `docs/agents.md` untuk aturan proyek yang wajib dipatuhi.
3. Baca dokumen spesifik tugas sebelum bertindak:
   - `docs/REDESIGN_SPEC.md` untuk redesign dan roadmap.
   - `docs/tech-stack.md` untuk Vercel, Neon PostgreSQL, Telegram, rahasia, dan tindakan manual.
   - `docs/workflow.md` untuk alur kerja dan verifikasi.
   - `docs/tourtravelinbali.com-design.md` untuk keputusan visual.
4. Tentukan prompt sebagai eksekusi, penjelasan/diskusi, atau campuran. Jangan ubah file saat pengguna hanya meminta penjelasan.
5. Bedakan otomatis dan manual. Perubahan repository dapat dikerjakan agent. Akun eksternal, dashboard, DNS, kredensial, dan environment variable harus dilakukan pengguna; berikan langkah manual lengkap dan jangan menebak hasilnya.
6. Kerjakan maksimal satu atau dua langkah per tahap. Verifikasi, catat hasil di `docs/progress.md`, lalu lanjut. Jika error berulang tanpa kemajuan, berhenti dan laporkan; jangan mengulang tanpa arah.
7. Jangan menyimpan rahasia di repository atau dokumentasi.

Stack sementara: deploy Vercel, database Neon PostgreSQL. Jangan menambah Docker/VPS atau migrasi hosting tanpa instruksi eksplisit.
