import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";
import { uploadPaymentProofAction } from "./actions";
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
import { Input } from "@/components/ui/input";
import { FileText } from "lucide-react";

const statusVariant: Record<InvoiceStatus, "destructive" | "warning" | "success"> = {
  UNPAID: "destructive",
  PENDING_CONFIRMATION: "warning",
  PAID: "success",
};

const statusLabel: Record<InvoiceStatus, string> = {
  UNPAID: "Belum Bayar",
  PENDING_CONFIRMATION: "Menunggu Konfirmasi",
  PAID: "Lunas",
};

export default async function TenantInvoicesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const invoices = await prisma.invoice.findMany({
    where: { booking: { userId: user.id } },
    include: {
      booking: { include: { room: true } },
      payment: true,
    },
    orderBy: [{ dueDate: "asc" }],
  });

  async function handleUpload(formData: FormData) {
    "use server";
    await uploadPaymentProofAction(formData);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Tagihan & Pembayaran</h1>
        <p className="text-sm text-zinc-500">
          Upload bukti transfer untuk tagihan bulanan Anda atau cetak kuitansi resmi.
        </p>
      </div>

      {invoices.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-zinc-500">
            Belum ada tagihan. Tagihan otomatis terbit setelah pemesanan disetujui pemilik.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {invoices.map((inv) => (
            <Card key={inv.id}>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">
                      {inv.invoiceNumber} — {inv.booking.room.name} (Bulan ke-{inv.monthNumber})
                    </CardTitle>
                    <CardDescription>
                      Jatuh tempo:{" "}
                      <strong className="text-zinc-900">
                        {new Date(inv.dueDate).toLocaleDateString("id-ID")}
                      </strong>
                    </CardDescription>
                  </div>
                  <Badge variant={statusVariant[inv.status]}>
                    {statusLabel[inv.status]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xl font-bold text-indigo-600">
                  {formatRupiah(Number(inv.amount))}
                </p>

                {inv.status !== InvoiceStatus.PAID ? (
                  <form action={handleUpload} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="invoiceId" value={inv.id} />
                    <Input
                      name="proof"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      required
                      className="w-64"
                    />
                    <Button type="submit" size="sm">
                      {inv.status === InvoiceStatus.PENDING_CONFIRMATION
                        ? "Ganti Bukti Transfer"
                        : "Upload Bukti Bayar"}
                    </Button>
                  </form>
                ) : (
                  <Link href={`/portal/invoices/${inv.id}/receipt`}>
                    <Button size="sm" variant="outline">
                      <FileText className="w-4 h-4 mr-1.5" />
                      Lihat & Cetak Kuitansi PDF
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
