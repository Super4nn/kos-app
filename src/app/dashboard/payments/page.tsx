import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";
import { confirmPaymentAction } from "./actions";
import { InvoiceStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const statusVariant: Record<InvoiceStatus, "destructive" | "warning" | "success"> = {
  UNPAID: "destructive",
  PENDING_CONFIRMATION: "warning",
  PAID: "success",
};

export default async function DashboardPaymentsPage() {
  const invoices = await prisma.invoice.findMany({
    include: {
      booking: { include: { room: true, user: true } },
      payment: true,
    },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">
          Verifikasi Pembayaran
        </h1>
        <p className="text-sm text-zinc-500">
          Periksa bukti transfer penyewa dan konfirmasi pembayaran menjadi lunas.
        </p>
      </div>

      {invoices.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-zinc-500">
            Belum ada data tagihan.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {invoices.map((inv) => (
            <Card key={inv.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{inv.invoiceNumber}</CardTitle>
                    <CardDescription>
                      {inv.booking.user.name} · {inv.booking.room.name} (Bln ke-{inv.monthNumber})
                    </CardDescription>
                  </div>
                  <Badge variant={statusVariant[inv.status]}>{inv.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="text-lg font-bold text-indigo-600">
                  {formatRupiah(Number(inv.amount))}
                </p>
                <p className="text-xs text-zinc-500">
                  Jatuh tempo: {new Date(inv.dueDate).toLocaleDateString("id-ID")}
                </p>

                {inv.payment && (
                  <div className="space-y-2 pt-1">
                    <a
                      href={inv.payment.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-indigo-600 hover:underline block"
                    >
                      Lihat Foto Bukti Transfer →
                    </a>

                    {inv.status === InvoiceStatus.PENDING_CONFIRMATION && (
                      <form
                        action={async () => {
                          "use server";
                          await confirmPaymentAction(inv.id);
                        }}
                      >
                        <Button type="submit" size="sm">
                          Konfirmasi Lunas
                        </Button>
                      </form>
                    )}

                    {inv.status === InvoiceStatus.PAID && inv.payment.confirmedAt && (
                      <p className="text-xs text-emerald-600">
                        ✓ Dikonfirmasi pada{" "}
                        {new Date(inv.payment.confirmedAt).toLocaleDateString("id-ID")}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
