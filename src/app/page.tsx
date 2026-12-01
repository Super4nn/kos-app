import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { RoomStatus } from "@prisma/client";
import { RoomCatalog, type RoomItem } from "@/components/RoomCatalog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, ShieldCheck, Sparkles, Wifi, Zap } from "lucide-react";

export const instant = false;

export default async function HomePage() {
  const availableRoomsRaw = await prisma.room.findMany({
    where: { status: RoomStatus.AVAILABLE },
    include: {
      facilities: true,
      photos: { orderBy: { order: "asc" } },
      pricings: { orderBy: { durationMonths: "asc" } },
      houseRules: true,
    },
    orderBy: { number: "asc" },
  });

  const rooms: RoomItem[] = availableRoomsRaw.map((r) => ({
    id: r.id,
    name: r.name,
    number: r.number,
    floor: r.floor,
    sizeM2: r.sizeM2,
    description: r.description,
    depositAmount: Number(r.depositAmount),
    facilities: r.facilities.map((f) => ({ id: f.id, name: f.name })),
    photos: r.photos.map((p) => ({ id: p.id, url: p.url, order: p.order })),
    pricings: r.pricings.map((p) => ({
      id: p.id,
      durationMonths: p.durationMonths,
      pricePerMonth: Number(p.pricePerMonth),
    })),
    houseRules: r.houseRules.map((hr) => ({ id: hr.id, rule: hr.rule })),
  }));

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl tracking-tight text-indigo-600">
            KosApp
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Masuk
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Daftar</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-zinc-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 md:py-24">
          <div className="max-w-3xl space-y-6">
            <Badge variant="success" className="px-3 py-1 text-xs">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              {rooms.length} Kamar Tersedia Siap Huni
            </Badge>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-950 leading-tight">
              Hunian Kos Nyaman, Aman, dan Bebas Ribet.
            </h1>
            <p className="text-lg text-zinc-600 leading-relaxed">
              Pilih kamar sesuai budget dan durasi sewa Anda. Dapatkan harga lebih hemat untuk kontrak 3, 6, hingga 12 bulan dengan fasilitas lengkap siap pakai.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href="#katalog">
                <Button size="lg">Lihat Kamar Tersedia</Button>
              </a>
              <Link href="/portal">
                <Button size="lg" variant="outline">
                  Portal Penyewa
                </Button>
              </Link>
            </div>
          </div>

          {/* Highlight Keunggulan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 pt-8 border-t border-zinc-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                <Wifi className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">WiFi Cepat 100 Mbps</p>
                <p className="text-xs text-zinc-500">Stabil untuk kuliah & WFH</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">Keamanan & Akses 24 Jam</p>
                <p className="text-xs text-zinc-500">CCTV & gerbang terkunci</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">Booking & Tagihan Digital</p>
                <p className="text-xs text-zinc-500">Transparan dengan kuitansi resmi</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Katalog Kamar */}
      <section id="katalog" className="mx-auto max-w-7xl px-4 sm:px-6 py-14 space-y-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900">
            Katalog Kamar Tersedia
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Gunakan filter di bawah untuk menemukan kamar yang paling sesuai.
          </p>
        </div>

        <RoomCatalog rooms={rooms} />
      </section>

      {/* Lokasi Strategis */}
      <section className="bg-white border-t border-zinc-200 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Lokasi Strategis & Akses Mudah</h2>
            <p className="text-sm text-zinc-600">
              Berada di kawasan tenang namun dekat dengan pusat aktivitas mahasiswa dan perkantoran.
            </p>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                <span><strong>5 menit</strong> jalan kaki ke Kampus Utama</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                <span><strong>3 menit</strong> ke Minimarket & Pusat Kuliner</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                <span><strong>7 menit</strong> ke Halte / Stasiun Terdekat</span>
              </li>
            </ul>
          </div>

          {/* FAQ */}
          <div className="space-y-3">
            <h2 className="text-2xl font-bold mb-4">Pertanyaan Umum (FAQ)</h2>
            <details className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <summary className="font-medium text-sm cursor-pointer">
                Bagaimana cara memesan kamar?
              </summary>
              <p className="text-sm text-zinc-600 mt-2">
                Daftar akun penyewa, lengkapi profil & KTP, lalu pilih kamar dan durasi sewa. Pemilik akan meninjau dan menyetujui pemesanan Anda.
              </p>
            </details>
            <details className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <summary className="font-medium text-sm cursor-pointer">
                Apakah uang deposit dikembalikan?
              </summary>
              <p className="text-sm text-zinc-600 mt-2">
                Ya, uang jaminan/deposit dikembalikan penuh saat masa kontrak selesai selama tidak ada kerusakan fasilitas kamar.
              </p>
            </details>
            <details className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <summary className="font-medium text-sm cursor-pointer">
                Apakah harga lebih murah jika sewa langsung 6 atau 12 bulan?
              </summary>
              <p className="text-sm text-zinc-600 mt-2">
                Benar! Setiap kamar memiliki tarif diskon khusus untuk kontrak 3, 6, dan 12 bulan.
              </p>
            </details>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200 bg-zinc-50 py-8 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} KosApp. Manajemen Kos Modern.
      </footer>
    </div>
  );
}
