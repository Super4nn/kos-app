import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";
import { InvoiceStatus } from "@prisma/client";
import { PrintButton } from "@/components/PrintButton";

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { invoiceId } = await params;

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      booking: {
        include: { room: true, user: true },
      },
      payment: true,
    },
  });

  if (
    !invoice ||
    invoice.booking.userId !== user.id ||
    invoice.status !== InvoiceStatus.PAID ||
    !invoice.payment
  ) {
    notFound();
  }

  const qrData = encodeURIComponent(
    invoice.payment.receiptQr || `KOSAPP-${invoice.invoiceNumber}`
  );
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${qrData}`;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex justify-end">
        <PrintButton />
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm space-y-6">
        <div className="flex items-start justify-between border-b border-zinc-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-indigo-600">KosApp</h1>
            <p className="text-xs text-zinc-500 mt-1">
              Kuitansi Pembayaran Sewa Resmi
            </p>
          </div>
          <div className="text-right">
            <span className="inline-block rounded-md bg-emerald-100 text-emerald-800 px-3 py-1 text-xs font-bold">
              LUNAS / PAID
            </span>
            <p className="text-xs text-zinc-500 mt-2">{invoice.invoiceNumber}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-zinc-500 text-xs">Diterima Dari</p>
            <p className="font-semibold text-zinc-900">
              {invoice.booking.user.name}
            </p>
            <p className="text-xs text-zinc-500">{invoice.booking.user.email}</p>
          </div>
          <div>
            <p className="text-zinc-500 text-xs">Unit Kamar</p>
            <p className="font-semibold text-zinc-900">
              {invoice.booking.room.name}
            </p>
            <p className="text-xs text-zinc-500">
              No. {invoice.booking.room.number} · Bulan ke-{invoice.monthNumber}
            </p>
          </div>
          <div>
            <p className="text-zinc-500 text-xs">Tanggal Konfirmasi</p>
            <p className="font-medium text-zinc-900">
              {invoice.payment.confirmedAt
                ? new Date(invoice.payment.confirmedAt).toLocaleDateString("id-ID")
                : "-"}
            </p>
          </div>
          <div>
            <p className="text-zinc-500 text-xs">Total Pembayaran</p>
            <p className="text-xl font-bold text-indigo-600">
              {formatRupiah(Number(invoice.amount))}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200 pt-6">
          <div className="text-xs text-zinc-500 space-y-1">
            <p className="font-medium text-zinc-700">Verifikasi Keaslian Digital</p>
            <p>Kode: {invoice.payment.receiptQr}</p>
            <p>Dokumen ini sah dan diterbitkan secara otomatis oleh sistem KosApp.</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrUrl}
            alt="QR Verifikasi Kuitansi"
            width={96}
            height={96}
            className="rounded-lg border border-zinc-200"
          />
        </div>
      </div>
    </div>
  );
}
