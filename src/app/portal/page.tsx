import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";
import { BookingStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const bookingVariant: Record<
  BookingStatus,
  "warning" | "success" | "destructive" | "secondary"
> = {
  PENDING: "warning",
  ACTIVE: "success",
  REJECTED: "destructive",
  COMPLETED: "secondary",
};

const bookingLabel: Record<BookingStatus, string> = {
  PENDING: "Menunggu Approval",
  ACTIVE: "Kontrak Aktif",
  REJECTED: "Ditolak",
  COMPLETED: "Selesai",
};

export default async function PortalHomePage({
  searchParams,
}: {
  searchParams: Promise<{ booked?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { booked } = await searchParams;

  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
    include: {
      room: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Portal Penyewa</h1>
          <p className="text-sm text-zinc-500">
            Pantau status pemesanan kamar, tagihan sewa, dan kelengkapan profil.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/portal/profile">
            <Button variant="outline" size="sm">
              Profil & KTP
            </Button>
          </Link>
          <Link href="/#katalog">
            <Button size="sm">Cari Kamar</Button>
          </Link>
        </div>
      </div>

      {booked === "1" && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">
          ✅ Pemesanan berhasil dikirim! Menunggu konfirmasi dari pemilik kos.
        </div>
      )}

      {bookings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="text-zinc-500 text-sm">
              Anda belum memiliki pemesanan kamar.
            </p>
            <Link href="/#katalog">
              <Button>Lihat Kamar Tersedia</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((b) => (
            <Card key={b.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle>{b.room.name}</CardTitle>
                    <CardDescription>
                      No. {b.room.number} · Durasi {b.durationMonths} bulan
                    </CardDescription>
                  </div>
                  <Badge variant={bookingVariant[b.status]}>
                    {bookingLabel[b.status]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-zinc-600">
                <p>
                  Periode:{" "}
                  <strong className="text-zinc-900">
                    {new Date(b.startDate).toLocaleDateString("id-ID")} –{" "}
                    {new Date(b.endDate).toLocaleDateString("id-ID")}
                  </strong>
                </p>
                <p>
                  Total Sewa:{" "}
                  <strong className="text-zinc-900">
                    {formatRupiah(Number(b.totalAmount))}
                  </strong>
                </p>
                <p>
                  Deposit:{" "}
                  <strong className="text-zinc-900">
                    {formatRupiah(Number(b.depositAmount))}
                  </strong>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
