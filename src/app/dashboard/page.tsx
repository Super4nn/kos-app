import Link from "next/link";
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
import {
  AlertCircle,
  ArrowUpRight,
  BedDouble,
  CheckCircle2,
  Clock,
  MessageCircle,
  Plus,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Wrench,
} from "lucide-react";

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
  const [rooms, activeBookings, pendingBookingsCount, invoices, openMaintenance] =
    await Promise.all([
      prisma.room.findMany(),
      prisma.booking.findMany({
        where: { status: BookingStatus.ACTIVE },
        include: { room: true, user: true },
      }),
      prisma.booking.count({
        where: { status: BookingStatus.PENDING },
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
  const pendingConfirmCount = invoices.filter(
    (i) => i.status === InvoiceStatus.PENDING_CONFIRMATION
  ).length;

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
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Owner Command Center
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pantau okupansi kamar, arus kas, dan tagihan penyewa dalam satu layar.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <Link href="/dashboard/rooms">
            <Button variant="outline" size="sm" className="bg-white">
              <Plus className="w-4 h-4 mr-1.5" />
              Tambah Kamar
            </Button>
          </Link>
          <PrintButton />
        </div>
      </div>

      {/* Action Alerts Bar (jika ada yang butuh tindakan owner) */}
      {(pendingBookingsCount > 0 || pendingConfirmCount > 0 || openMaintenance > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 print:hidden">
          {pendingBookingsCount > 0 && (
            <Link
              href="/dashboard/bookings"
              className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 hover:bg-amber-100/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-amber-900">
                    {pendingBookingsCount} Pemesanan Menunggu
                  </p>
                  <p className="text-[11px] text-amber-700">Perlu persetujuan Anda</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-amber-700" />
            </Link>
          )}

          {pendingConfirmCount > 0 && (
            <Link
              href="/dashboard/payments"
              className="flex items-center justify-between p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-200/80 hover:bg-indigo-100/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-indigo-900">
                    {pendingConfirmCount} Bukti Bayar Masuk
                  </p>
                  <p className="text-[11px] text-indigo-700">Siap diverifikasi</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-indigo-700" />
            </Link>
          )}

          {openMaintenance > 0 && (
            <Link
              href="/dashboard/maintenance"
              className="flex items-center justify-between p-3.5 rounded-xl bg-rose-50/80 border border-rose-200/80 hover:bg-rose-100/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Wrench className="w-5 h-5 text-rose-600 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-rose-900">
                    {openMaintenance} Laporan Kerusakan
                  </p>
                  <p className="text-[11px] text-rose-700">Butuh penanganan</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-rose-700" />
            </Link>
          )}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200/80 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardDescription className="text-xs font-medium text-slate-500">
              Okupansi Hunian
            </CardDescription>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <BedDouble className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <div className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {occupancyRate}%
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all"
                style={{ width: `${occupancyRate}%` }}
              />
            </div>
            <p className="text-xs text-slate-500">
              <strong className="text-slate-700">{occupiedCount}</strong> terisi ·{" "}
              <strong className="text-emerald-600">{availableCount}</strong> tersedia ·{" "}
              {maintenanceCount} maint.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardDescription className="text-xs font-medium text-slate-500">
              Pemasukan Terkumpul
            </CardDescription>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatRupiah(totalRevenue)}
            </div>
            <p className="text-xs text-emerald-600 font-medium">
              Dari {paidInvoices.length} tagihan lunas
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardDescription className="text-xs font-medium text-slate-500">
              Tagihan Belum Lunas
            </CardDescription>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <AlertCircle className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatRupiah(totalUnpaid)}
            </div>
            <p className="text-xs text-slate-500">
              {unpaidInvoices.length} tagihan menunggu pelunasan
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardDescription className="text-xs font-medium text-slate-500">
              Deposit Dipegang
            </CardDescription>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatRupiah(totalDepositHeld)}
            </div>
            <p className="text-xs text-slate-500">
              Dari {activeBookings.length} kontrak aktif
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Grafik & Radar Split */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Grafik Pemasukan Bulanan */}
        <Card className="lg:col-span-2 border-slate-200/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Tren Pemasukan Bulanan
            </CardTitle>
            <CardDescription className="text-xs">
              Akumulasi tagihan lunas 6 bulan terakhir.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <Wallet className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">
                  Belum ada data pemasukan lunas untuk ditampilkan.
                </p>
              </div>
            ) : (
              <div className="flex items-end gap-3 h-52 pt-6 border-b border-slate-100 pb-2">
                {chartData.map(([label, val]) => {
                  const heightPct = Math.max(
                    Math.round((val / maxChartVal) * 100),
                    10
                  );
                  return (
                    <div
                      key={label}
                      className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
                    >
                      <span className="text-[10px] font-semibold text-slate-600 opacity-80 group-hover:opacity-100 tabular-nums">
                        {formatRupiah(val)}
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-indigo-600 to-indigo-400 group-hover:from-indigo-700 group-hover:to-indigo-500 transition-all shadow-sm"
                        style={{ height: `${heightPct}%` }}
                      />
                      <span className="text-[11px] font-medium text-slate-500">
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
        <Card className="lg:col-span-3 border-slate-200/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">
                Radar Tagihan Jatuh Tempo
              </CardTitle>
              <CardDescription className="text-xs">
                Kirim pengingat WhatsApp 1-klik ke penyewa yang belum lunas.
              </CardDescription>
            </div>
            <Link href="/dashboard/payments" className="text-xs font-medium text-indigo-600 hover:underline print:hidden">
              Lihat Semua →
            </Link>
          </CardHeader>
          <CardContent>
            {unpaidInvoices.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-sm text-slate-600 font-medium">
                  Semua tagihan sudah lunas!
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {unpaidInvoices.slice(0, 6).map((inv) => (
                  <div
                    key={inv.id}
                    className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {inv.booking.user.name}{" "}
                        <span className="font-normal text-slate-400">·</span>{" "}
                        <span className="text-indigo-600 font-medium">
                          {inv.booking.room.name}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {inv.invoiceNumber} · Jatuh tempo{" "}
                        {new Date(inv.dueDate).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Badge
                        variant={
                          inv.status === InvoiceStatus.PENDING_CONFIRMATION
                            ? "warning"
                            : "destructive"
                        }
                        className="tabular-nums"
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
                          <Button size="sm" variant="outline" className="h-8 text-xs">
                            <MessageCircle className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                            Ingatkan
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
    </div>
  );
}
