# Spec: Aplikasi Manajemen Kos (MVP)

## Problem Statement

Pemilik kos saat ini mengelola kamar, penyewa, dan pembayaran secara manual (WhatsApp, buku catatan, transfer bank tanpa rekam jejak digital). Tidak ada cara bagi pelanggan untuk melihat kamar yang tersedia dan melakukan pemesanan secara mandiri. Pemilik kesulitan memantau status kamar, tagihan yang belum terbayar, dan riwayat keuangan.

## Solution

Aplikasi web manajemen kos yang menyediakan dua antarmuka:

1. **Dashboard Pemilik** — kelola kamar, approve/reject pemesanan, konfirmasi pembayaran, lihat laporan keuangan.
2. **Portal Pelanggan** — browse kamar tersedia, pesan kamar, upload bukti pembayaran bulanan, lihat riwayat kontrak dan tagihan.

Sistem mengotomasi siklus tagihan bulanan dan menjaga status kamar selalu akurat berdasarkan state pemesanan dan kontrak.

---

## User Stories

### Autentikasi

1. Sebagai pelanggan, saya ingin mendaftar dengan email dan password, agar saya bisa memiliki akun untuk melakukan pemesanan.
2. Sebagai pelanggan, saya ingin mendaftar dan login menggunakan akun Google, agar proses masuk lebih cepat.
3. Sebagai pelanggan, saya ingin login dengan email dan password, agar saya bisa mengakses portal saya.
4. Sebagai pemilik, saya ingin login dengan email dan password yang sudah dikonfigurasi sebelumnya, agar saya bisa mengakses dashboard admin.
5. Sebagai pengguna (pemilik maupun pelanggan), saya ingin bisa logout, agar sesi saya aman.

### Manajemen Kamar (Pemilik)

6. Sebagai pemilik, saya ingin menambah kamar baru dengan nama, nomor kamar, lantai, luas (m²), dan deskripsi bebas, agar kamar tersebut bisa ditampilkan ke pelanggan.
7. Sebagai pemilik, saya ingin mencentang fasilitas yang tersedia per kamar (AC, WiFi, kamar mandi dalam, kasur, lemari), agar pelanggan tahu apa yang didapat.
8. Sebagai pemilik, saya ingin mengatur harga sewa per kamar untuk masing-masing durasi (1, 3, 6, 12 bulan), agar harga diskon otomatis tampil sesuai pilihan durasi pelanggan.
9. Sebagai pemilik, saya ingin mengupload hingga 5 foto per kamar, agar pelanggan bisa melihat kondisi kamar secara visual.
10. Sebagai pemilik, saya ingin menghapus atau mengganti foto kamar, agar foto selalu up-to-date.
11. Sebagai pemilik, saya ingin mengedit semua detail kamar yang sudah ada, agar informasi kamar tetap akurat.
12. Sebagai pemilik, saya ingin menghapus kamar, agar kamar yang tidak aktif tidak muncul ke pelanggan.
13. Sebagai pemilik, saya ingin mengubah status kamar menjadi `maintenance`, agar kamar yang sedang direnovasi tidak bisa dipesan.
14. Sebagai pemilik, saya ingin mengubah kamar dari `maintenance` kembali ke `tersedia`, agar kamar bisa dipesan lagi setelah selesai direnovasi.
15. Sebagai pemilik, saya ingin melihat semua kamar beserta statusnya dalam satu tampilan, agar saya tahu kondisi keseluruhan kos saya.

### Browse & Pemesanan (Pelanggan)

16. Sebagai pelanggan, saya ingin melihat daftar kamar yang berstatus `tersedia`, agar saya tahu kamar mana yang bisa dipesan.
17. Sebagai pelanggan, saya ingin melihat detail kamar (foto, fasilitas, harga per durasi, luas, lantai, deskripsi), agar saya bisa membuat keputusan sebelum memesan.
18. Sebagai pelanggan, saya ingin memilih durasi sewa (1, 3, 6, atau 12 bulan) dan melihat harga totalnya, agar saya tahu berapa yang harus saya bayar.
19. Sebagai pelanggan, saya ingin mengirim pemesanan untuk sebuah kamar dengan memilih tanggal mulai dan durasi, agar pemilik bisa meninjau permintaan saya.
20. Sebagai pelanggan, saya ingin melihat status pemesanan saya (`pending`, `aktif`, `ditolak`, `selesai`), agar saya tahu apakah pemesanan saya disetujui.
21. Sebagai pelanggan, saya ingin menerima halaman konfirmasi setelah mengirim pemesanan, agar saya yakin pemesanan telah diterima.

### Approval Pemesanan (Pemilik)

22. Sebagai pemilik, saya ingin melihat daftar pemesanan dengan status `pending`, agar saya tahu siapa yang ingin menyewa kamar.
23. Sebagai pemilik, saya ingin melihat detail pemesanan (kamar, pelanggan, durasi, tanggal mulai), agar saya bisa membuat keputusan.
24. Sebagai pemilik, saya ingin menyetujui (approve) pemesanan, agar kamar berubah menjadi `terisi` dan kontrak dimulai.
25. Sebagai pemilik, saya ingin menolak (reject) pemesanan, agar kamar kembali ke `tersedia` dan pelanggan tahu permintaannya ditolak.
26. Sebagai pemilik, saya ingin melihat semua kontrak aktif beserta penyewa dan tanggal berakhirnya, agar saya bisa memantau hunian.

### Manajemen Pembayaran (Pemilik & Penyewa)

27. Sebagai sistem, saya ingin menggenerate tagihan secara otomatis setiap bulan berdasarkan tanggal mulai kontrak, agar penyewa selalu mendapat tagihan tepat waktu.
28. Sebagai penyewa, saya ingin melihat tagihan bulanan saya yang aktif beserta jumlah dan tanggal jatuh tempo, agar saya tahu kapan harus membayar.
29. Sebagai penyewa, saya ingin mengupload foto/file bukti transfer untuk sebuah tagihan, agar pemilik bisa memverifikasi pembayaran saya.
30. Sebagai penyewa, saya ingin melihat status tagihan saya (`belum_bayar`, `menunggu_konfirmasi`, `lunas`), agar saya tahu apakah pembayaran sudah dikonfirmasi.
31. Sebagai pemilik, saya ingin melihat semua tagihan yang berstatus `menunggu_konfirmasi` beserta bukti transfernya, agar saya bisa memverifikasi pembayaran.
32. Sebagai pemilik, saya ingin mengkonfirmasi pembayaran sebuah tagihan sehingga statusnya berubah menjadi `lunas`, agar catatan pembayaran akurat.
33. Sebagai pemilik, saya ingin melihat semua tagihan per penyewa (riwayat lengkap), agar saya bisa melacak historis pembayaran.

### Laporan Keuangan (Pemilik)

34. Sebagai pemilik, saya ingin melihat ringkasan pemasukan bulanan (total tagihan, total terkumpul, total belum bayar), agar saya tahu kondisi keuangan kos saya.
35. Sebagai pemilik, saya ingin melihat grafik pemasukan per bulan selama 12 bulan terakhir, agar saya bisa melihat tren.
36. Sebagai pemilik, saya ingin melihat breakdown pemasukan per kamar, agar saya tahu kamar mana yang paling menguntungkan.
37. Sebagai pemilik, saya ingin mengexport laporan keuangan bulanan ke PDF, agar saya bisa menyimpan atau mencetak rekap keuangan.

### Dashboard Overview (Pemilik)

38. Sebagai pemilik, saya ingin melihat ringkasan di halaman utama dashboard: jumlah kamar per status (tersedia/dipesan/terisi/maintenance), agar saya langsung tahu kondisi kos saat membuka aplikasi.
39. Sebagai pemilik, saya ingin melihat daftar penyewa aktif di dashboard, agar saya tahu siapa saja yang sedang menghuni kos.
40. Sebagai pemilik, saya ingin melihat tagihan yang mendekati jatuh tempo atau belum terbayar di dashboard, agar tidak ada tagihan yang terlewat.

---

## Implementation Decisions

### Stack & Infrastruktur

- **Framework**: Next.js dengan App Router. Semua halaman menggunakan Server Components secara default; komponen interaktif di-mark `"use client"` hanya jika diperlukan.
- **ORM**: Prisma dengan provider PostgreSQL.
- **Database & Auth & Storage**: Supabase — PostgreSQL untuk data, Supabase Auth untuk autentikasi (email/password + Google OAuth), Supabase Storage untuk foto kamar dan bukti transfer.
- **UI**: shadcn/ui sebagai component library di atas Tailwind CSS. Custom design dapat ditambahkan langsung di Tailwind.
- **Deployment**: Vercel. Environment variables Supabase dikonfigurasi di Vercel dashboard.

### Skema Database (Prisma)

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  role      Role     @default(TENANT)
  bookings  Booking[]
  createdAt DateTime @default(now())
}

enum Role { OWNER TENANT }

model Room {
  id          String       @id @default(uuid())
  name        String
  number      String
  floor       Int
  sizeM2      Float
  description String?
  facilities  Facility[]
  photos      RoomPhoto[]
  pricings    RoomPricing[]
  status      RoomStatus   @default(AVAILABLE)
  bookings    Booking[]
  createdAt   DateTime     @default(now())
}

enum RoomStatus { AVAILABLE PENDING OCCUPIED MAINTENANCE }

model Facility {
  id     String @id @default(uuid())
  name   String // "AC" | "WiFi" | "Kamar Mandi Dalam" | "Kasur" | "Lemari"
  roomId String
  room   Room   @relation(fields: [roomId], references: [id])
}

model RoomPhoto {
  id     String @id @default(uuid())
  url    String
  order  Int
  roomId String
  room   Room   @relation(fields: [roomId], references: [id])
}

model RoomPricing {
  id             String   @id @default(uuid())
  durationMonths Int      // 1 | 3 | 6 | 12
  pricePerMonth  Decimal
  roomId         String
  room           Room     @relation(fields: [roomId], references: [id])
}

model Booking {
  id        String        @id @default(uuid())
  roomId    String
  room      Room          @relation(fields: [roomId], references: [id])
  userId    String
  user      User          @relation(fields: [userId], references: [id])
  duration  Int           // 1 | 3 | 6 | 12 (bulan)
  startDate DateTime
  endDate   DateTime
  status    BookingStatus @default(PENDING)
  invoices  Invoice[]
  createdAt DateTime      @default(now())
}

enum BookingStatus { PENDING ACTIVE REJECTED COMPLETED }

model Invoice {
  id        String        @id @default(uuid())
  bookingId String
  booking   Booking       @relation(fields: [bookingId], references: [id])
  month     DateTime      // tanggal 1 bulan tagihan
  dueDate   DateTime
  amount    Decimal
  status    InvoiceStatus @default(UNPAID)
  payment   Payment?
  createdAt DateTime      @default(now())
}

enum InvoiceStatus { UNPAID PENDING_CONFIRMATION PAID }

model Payment {
  id          String   @id @default(uuid())
  invoiceId   String   @unique
  invoice     Invoice  @relation(fields: [invoiceId], references: [id])
  proofUrl    String   // Supabase Storage URL
  confirmedAt DateTime?
  confirmedBy String?  // userId pemilik
  createdAt   DateTime @default(now())
}
```

### Autentikasi & Role

- Supabase Auth menangani session. Setelah login, `role` user diambil dari tabel `User` di database (bukan dari Supabase metadata).
- Pemilik memiliki role `OWNER` — akun dibuat manual satu kali (seed atau via Supabase dashboard).
- Middleware Next.js memproteksi route: `/dashboard/*` hanya untuk `OWNER`, `/portal/*` hanya untuk `TENANT`.

### Status Kamar — State Machine

Transisi status kamar dikontrol ketat melalui Server Actions:

```
AVAILABLE → PENDING     (saat booking dibuat)
PENDING   → OCCUPIED    (saat pemilik approve booking)
PENDING   → AVAILABLE   (saat pemilik reject booking)
OCCUPIED  → AVAILABLE   (saat kontrak selesai / endDate tercapai)
ANY       → MAINTENANCE (pemilik set manual)
MAINTENANCE → AVAILABLE (pemilik set manual)
```

Tidak ada transisi lain yang diizinkan. Validasi dilakukan di Server Action, bukan di UI.

### Tagihan Otomatis

- Saat booking di-approve, sistem langsung generate semua invoice untuk seluruh durasi kontrak (misal: kontrak 3 bulan → 3 invoice sekaligus, masing-masing dengan `dueDate` = tanggal mulai + N bulan).
- `amount` per invoice = `pricePerMonth` dari `RoomPricing` untuk durasi yang dipilih.
- Status invoice dimulai dari `UNPAID`.

### Upload Foto & Bukti Transfer

- Foto kamar: disimpan di Supabase Storage bucket `room-photos`. Max 5 foto per kamar. Format: JPG/PNG/WebP, max 5MB per file.
- Bukti transfer: disimpan di Supabase Storage bucket `payment-proofs`. Hanya bisa diakses oleh penyewa yang bersangkutan dan pemilik.

### Laporan Keuangan

- Data laporan dihitung on-demand dari tabel `Invoice` dan `Payment` (tidak ada tabel agregat terpisah di MVP).
- Export PDF menggunakan library di sisi server (misalnya `@react-pdf/renderer` atau `puppeteer`), dirender sebagai route handler Next.js (`GET /api/reports/[month]/pdf`).

---

## Testing Decisions

### Seam Tunggal: Server Actions / API Route Handlers

Semua test diarahkan ke **satu seam**: Next.js Server Actions dan API Route handlers. Ini adalah batas antara UI dan data layer (Prisma + Supabase). Test memanggil action/handler secara langsung dengan input tertentu dan memverifikasi:
- Return value / response yang dikembalikan
- Perubahan state di database (via Prisma test client)
- Error yang dilempar untuk input tidak valid

**Yang tidak ditest di seam ini:**
- Rendering UI (komponen React)
- Detail implementasi internal (fungsi helper private)

### Prioritas Test

1. **State machine kamar** — transisi status yang tidak valid harus diblok (misal: `MAINTENANCE → OCCUPIED` tidak boleh lolos).
2. **Approval flow** — approve booking mengubah status kamar ke `OCCUPIED` dan menggenerate semua invoice sekaligus.
3. **Generate invoice** — jumlah invoice yang dibuat = durasi kontrak, amount per invoice benar sesuai pricing.
4. **Upload bukti & konfirmasi pembayaran** — status invoice berubah dengan benar di setiap langkah.
5. **Akses kontrol** — TENANT tidak bisa memanggil action milik OWNER dan sebaliknya.

### Prior Art

Belum ada test di repo (codebase baru). Konvensi test akan dibangun saat implementasi dimulai menggunakan Vitest + testing-library untuk unit/integration, Playwright untuk E2E jika diperlukan.

---

## Out of Scope

- **Notifikasi** (email/WhatsApp/push) — tidak ada di MVP.
- **Multi-owner / SaaS** — aplikasi untuk satu pemilik saja.
- **Payment gateway** (Midtrans, Xendit) — pembayaran manual dengan upload bukti transfer.
- **Perpanjangan kontrak otomatis** — penyewa harus buat booking baru.
- **Mobile app** (iOS/Android) — web-only.
- **Chat antara pemilik dan penyewa**.
- **Denda keterlambatan pembayaran**.

---

## Further Notes

- **Supabase Row Level Security (RLS)**: Karena Prisma digunakan sebagai ORM (service-side), RLS Supabase tidak wajib diaktifkan untuk operasi database. Namun RLS **harus diaktifkan** untuk Supabase Storage buckets (`room-photos` public read, `payment-proofs` private).
- **Seed data**: Akun pemilik dan beberapa kamar contoh perlu diseed di awal development untuk memudahkan testing lokal.
- **Timezone**: Semua operasi tanggal menggunakan WIB (UTC+7). `dueDate` invoice dihitung dalam WIB.
- **Urutan implementasi yang disarankan**: Auth → Manajemen Kamar → Pemesanan → Approval → Tagihan & Pembayaran → Laporan.
