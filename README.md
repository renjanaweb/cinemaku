# CinemaKu — Selagi Kau Disini (Next.js + Neon + Prisma)

Starter project baru untuk pemesanan tiket. Project ini terpisah dari project lama.

## Fitur
- Poster dan landing page film.
- Dua jadwal awal: 15 Desember 2026 pukul 11.05 dan 13.00 WIB.
- Denah A1–A8, B1–B8, C1–C4.
- Kursi dan jadwal dibaca dari database Neon.
- Booking disimpan ke PostgreSQL melalui Prisma.
- Kursi diubah menjadi BOOKED dalam transaksi database agar tidak mudah dipesan ganda.
- Kode booking otomatis.

## Persiapan
Butuh Node.js 20 atau lebih baru dan akun Neon.

1. Ekstrak ZIP lalu buka folder `cinemaku-next-neon` di VS Code.
2. Buka terminal di folder project.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `DATABASE_URL` dengan connection string Neon. Gunakan connection string pooled Neon untuk aplikasi, dengan `sslmode=require`.
6. Jalankan:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run dev
   ```
7. Buka `http://localhost:3000`.

## Catatan
- Harga awal Rp25.000 per tiket. Ubah nilai `price` di `prisma/seed.ts` sebelum seed, atau edit record Show di database.
- A1 sesi 11:05 ditandai sudah terisi mengikuti warna hijau pada denah referensi. Sesi 13:00 seluruh kursi dimulai tersedia.
- Status kursi hijau berarti sudah dipesan. Untuk mereset demo, ubah/hapus data terkait di Neon.
- Belum ada payment gateway, QR ticket, email/WhatsApp otomatis, login admin, atau deployment. Jangan menganggap konfirmasi booking sebagai bukti pembayaran.
- Simpan `.env` secara privat. Jangan commit ke GitHub.
- Untuk produksi, tambahkan autentikasi admin, validasi server lebih ketat, rate limiting, mekanisme kedaluwarsa booking/pembayaran, dan kebijakan privasi.
