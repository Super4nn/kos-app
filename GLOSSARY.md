# Glossary — Kos App

Domain terminology untuk aplikasi manajemen kos.

## Entitas Utama

| Term | Definisi |
|---|---|
| **Kos** | Properti tempat tinggal yang terdiri dari beberapa kamar yang disewakan |
| **Kamar** | Unit sewa individual dalam sebuah kos |
| **Pemilik** | Admin tunggal yang mengelola kamar, pemesanan, dan pembayaran |
| **Pelanggan / Penyewa** | Pengguna yang menyewa atau ingin menyewa kamar |
| **Pemesanan (Booking)** | Permintaan sewa kamar oleh pelanggan yang menunggu persetujuan pemilik |
| **Kontrak** | Perjanjian sewa aktif antara pemilik dan penyewa (booking yang diapprove) |
| **Tagihan (Invoice)** | Tagihan sewa bulanan yang digenerate otomatis per siklus kontrak |
| **Pembayaran (Payment)** | Bukti transfer yang diupload penyewa untuk melunasi tagihan |
| **Fasilitas** | Fitur/perlengkapan kamar (AC, WiFi, kamar mandi dalam, kasur, lemari, dll.) |

## Status Kamar

| Status | Makna |
|---|---|
| `tersedia` | Kamar kosong, bisa dipesan |
| `dipesan` | Ada pemesanan pending menunggu approval pemilik |
| `terisi` | Kamar sedang disewa (kontrak aktif) |
| `maintenance` | Kamar sedang direnovasi, tidak bisa dipesan |

## Status Pemesanan

| Status | Makna |
|---|---|
| `pending` | Menunggu approval pemilik |
| `aktif` | Disetujui, kontrak berjalan |
| `ditolak` | Ditolak pemilik |
| `selesai` | Kontrak berakhir |

## Status Tagihan

| Status | Makna |
|---|---|
| `belum_bayar` | Tagihan belum dibayar |
| `menunggu_konfirmasi` | Penyewa sudah upload bukti, menunggu konfirmasi pemilik |
| `lunas` | Pemilik sudah konfirmasi pembayaran |

## Durasi Sewa

Pilihan preset: **1 bulan**, **3 bulan**, **6 bulan**, **12 bulan**. Harga per bulan berbeda per durasi (makin panjang makin murah).
