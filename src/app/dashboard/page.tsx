import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";
import {
  BookingStatus,
  InvoiceStatus,
  MaintenanceStatus,
  RoomStatus,
} from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PrintButton } from "@/components/PrintButton";
import { MessageCircle } from "lucide-react";

function buildReminderWaUrl(
  phone: string | null,
  name: string,
  roomName: string,
  invoiceNumber: string,
  amount: number,
  dueDate: Date
) {
  const cleanPhone = (phone || "").replace(/[^0-9]/g, "");
  const formatted = cleanPhone.startsWith("0")
    ? "62" + cleanPhone.slice(1)
    : cleanPhone;
  const text = encodeURIComponent(
    `Halo ${name}, ini pengingat tagihan sewa ${roomName} (${invoiceNumber}) sebesar ${formatRupiah(
      amount
    )} dengan jatuh tempo ${dueDate.toLocaleDateString("id-ID")}. Terima kasih.`
  );
  return `https://wa.me/${formatted}?text=${text}`;
}

export default async function DashboardOverviewPage() {
  const [rooms, activeBookings, invoices, openMaintenance] = await Promise.all([
    prisma.room.findMany(),
    prisma.booking.findMany({
      where: { status: BookingStatus.ACTIVE },
      include: { room: true, user: true },
    }),
    prisma.invoice.findMany({
      include: { booking: { include: { room: true, user: true } } },
      orderBy: { dueDate: "asc" },
    }),
    prisma.maintenanceRequest.count({
      where: { status: { not: MaintenanceStatus.RESOLVED } },
    }),
  ]);

  const totalRooms = rooms.length;
  const occupiedCount = rooms.filter((r) => r.status === RoomStatus.OCCUPIED).length;
  const availableCount = rooms.filter((r) => r.status === RoomStatus.AVAILABLE).length;
  const maintenanceCount = rooms.filter(
    (r) => r.status === RoomStatus.MAINTENANCE
  ).length;
  const occupancyRate =
    totalRooms > 0 ? Math.round((occupiedCount / totalRooms) * 100) : 0;

  const paidInvoices = invoices.filter((i) => i.status === InvoiceStatus.PAID);
  const unpaidInvoices = invoices.filter((i) => i.status !== InvoiceStatus.PAID);

  const totalRevenue = paidInvoices.reduce(
    (sum, i) => sum + Number(i.amount),
    0
  );
  const totalUnpaid = unpaidInvoices.reduce(
    (sum, i) => sum + Number(i.amount),
    0
  );
  const totalDepositHeld = activeBookings.reduce(
    (sum, b) => sum + Number(b.depositAmount),
    0
  );

  // Agregasi pemasukan per bulan untuk grafik
  const monthlyMap = new Map<string, number>();
  for (const inv of paidInvoices) {
    const label = new Date(inv.dueDate).toLocaleDateString("id-ID", {
      month: "short",
      year: "2-digit",
    });
    monthlyMap.set(label, (monthlyMap.get(label) || 0) + Number(inv.amount));
  }
  const chartData = Array.from(monthlyMap.entries()).slice(-6);
  const maxChartVal = Math.max(...chartData.map(([, v]) => v), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            Owner Command Center
          </h1>
          <p className="text-sm text-zinc-500">
            Ringkasan okupansi, arus kas, tagihan jatuh tempo, dan laporan keuangan.
          </p>
        </div>
        <PrintButton />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Okupansi Hunian</CardDescription>
            <CardTitle className="text-3xl text-indigo-600">
              {occupancyRate}%
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-zinc-500">
            {occupiedCount} terisi · {availableCount} tersedia · {maintenanceCount} maintenance
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pemasukan Terkumpul</CardDescription>
            <CardTitle className="text-2xl text-emerald-600">
              {formatRupiah(totalRevenue)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-zinc-500">
            Dari {paidInvoices.length} tagihan lunas
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tagihan Belum Lunas</CardDescription>
            <CardTitle className="text-2xl text-amber-600">
              {formatRupiah(totalUnpaid)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-zinc-500">
            {unpaidInvoices.length} tagihan menunggu pembayaran
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Deposit Dipegang & Komplain</CardDescription>
            <CardTitle className="text-2xl text-zinc-900">
              {formatRupiah(totalDepositHeld)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-zinc-500">
            {openMaintenance} laporan kerusakan aktif
          </CardContent>
        </Card>
      </div>

      {/* Grafik Pemasukan Bulanan */}
      <Card>
        <CardHeader>
          <CardTitle>Tren Pemasukan Bulanan</CardTitle>
          <CardDescription>
            Berdasarkan tagihan yang sudah dikonfirmasi lunas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <p className="text-sm text-zinc-500 py-8 text-center">
              Belum ada data pemasukan lunas untuk ditampilkan di grafik.
            </p>
          ) : (
            <div className="flex items-end gap-4 h-48 pt-6">
              {chartData.map(([label, val]) => {
                const heightPct = Math.max(Math.round((val / maxChartVal) * 100), 8);
                return (
                  <div
                    key={label}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <span className="text-[11px] font-medium text-zinc-600">
                      {formatRupiah(val)}
                    </span>
                    <div
                      className="w-full max-w-[64px] rounded-t-lg bg-indigo-600 transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-xs font-medium text-zinc-500">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Radar Tagihan Jatuh Tempo */}
      <Card>
        <CardHeader>
          <CardTitle>Radar Tagihan Jatuh Tempo</CardTitle>
          <CardDescription>
            Kirim pengingat WhatsApp 1-klik ke penyewa yang belum melunasi tagihan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {unpaidInvoices.length === 0 ? (
            <p className="text-sm text-zinc-500 py-6 text-center">
              Semua tagihan sudah lunas! 🎉
            </p>
          ) : (
            <div className="space-y-3">
              {unpaidInvoices.slice(0, 10).map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-zinc-900">
                      {inv.booking.user.name} — {inv.booking.room.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {inv.invoiceNumber} · Jatuh tempo{" "}
                      {new Date(inv.dueDate).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        inv.status === InvoiceStatus.PENDING_CONFIRMATION
                          ? "warning"
                          : "destructive"
                      }
                    >
                      {formatRupiah(Number(inv.amount))}
                    </Badge>
                    {inv.booking.user.phone && (
                      <a
                        href={buildReminderWaUrl(
                          inv.booking.user.phone,
                          inv.booking.user.name,
                          inv.booking.room.name,
                          inv.invoiceNumber,
                          Number(inv.amount),
                          new Date(inv.dueDate)
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="print:hidden"
                      >
                        <Button size="sm" variant="outline">
                          <MessageCircle className="w-4 h-4 mr-1.5 text-emerald-600" />
                          Ingatkan WA
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
