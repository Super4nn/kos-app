import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";
import { approveBookingAction, rejectBookingAction } from "./actions";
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
import { MessageCircle } from "lucide-react";

const statusVariant: Record<
  BookingStatus,
  "warning" | "success" | "destructive" | "secondary"
> = {
  PENDING: "warning",
  ACTIVE: "success",
  REJECTED: "destructive",
  COMPLETED: "secondary",
};

function buildWhatsAppUrl(phone: string | null, name: string, roomName: string, number: string) {
  const cleanPhone = (phone || "").replace(/[^0-9]/g, "");
  const formattedPhone = cleanPhone.startsWith("0")
    ? "62" + cleanPhone.slice(1)
    : cleanPhone;
  const text = encodeURIComponent(
    `Halo ${name}, pemesanan Anda untuk ${roomName} (No. ${number}) telah kami terima/setujui. Silakan cek Portal Penyewa untuk melihat tagihan pertama dan instruksi pembayaran.`
  );
  return `https://wa.me/${formattedPhone}?text=${text}`;
}

export default async function DashboardBookingsPage() {
  const bookings = await prisma.booking.findMany({
    include: {
      room: true,
      user: true,
      invoices: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">
          Pusat Approval Pemesanan
        </h1>
        <p className="text-sm text-zinc-500">
          Setujui atau tolak pemesanan masuk. Persetujuan otomatis menerbitkan jadwal tagihan bulanan.
        </p>
      </div>

      {bookings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-zinc-500">
            Belum ada pemesanan masuk.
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
                      Pemesan: <strong className="text-zinc-900">{b.user.name}</strong> ({b.user.email})
                    </CardDescription>
                  </div>
                  <Badge variant={statusVariant[b.status]}>{b.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2 text-zinc-600">
                  <p>
                    No. WA:{" "}
                    <strong className="text-zinc-900">
                      {b.user.phone || "-"}
                    </strong>
                  </p>
                  <p>
                    Durasi:{" "}
                    <strong className="text-zinc-900">
                      {b.durationMonths} Bulan
                    </strong>
                  </p>
                  <p>
                    Mulai:{" "}
                    <strong className="text-zinc-900">
                      {new Date(b.startDate).toLocaleDateString("id-ID")}
                    </strong>
                  </p>
                  <p>
                    Total Sewa:{" "}
                    <strong className="text-zinc-900">
                      {formatRupiah(Number(b.totalAmount))}
                    </strong>
                  </p>
                </div>

                {b.user.idCardUrl && (
                  <p className="text-xs text-emerald-600">
                    ✓ Berkas KTP penyewa sudah terunggah
                  </p>
                )}

                {b.invoices.length > 0 && (
                  <p className="text-xs text-indigo-600">
                    ✓ {b.invoices.length} invoice bulanan telah diterbitkan
                  </p>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  {b.status === BookingStatus.PENDING && (
                    <>
                      <form
                        action={async () => {
                          "use server";
                          await approveBookingAction(b.id);
                        }}
                      >
                        <Button type="submit" size="sm">
                          Setujui (Approve)
                        </Button>
                      </form>
                      <form
                        action={async () => {
                          "use server";
                          await rejectBookingAction(b.id);
                        }}
                      >
                        <Button type="submit" size="sm" variant="destructive">
                          Tolak
                        </Button>
                      </form>
                    </>
                  )}

                  {b.user.phone && (
                    <a
                      href={buildWhatsAppUrl(
                        b.user.phone,
                        b.user.name,
                        b.room.name,
                        b.room.number
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button type="button" size="sm" variant="outline">
                        <MessageCircle className="w-4 h-4 mr-1.5 text-emerald-600" />
                        Hubungi via WhatsApp
                      </Button>
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
