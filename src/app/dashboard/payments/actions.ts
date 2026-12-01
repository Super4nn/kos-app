"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { InvoiceStatus, Role } from "@prisma/client";

export async function confirmPaymentAction(invoiceId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.OWNER) {
    throw new Error("Forbidden: hanya pemilik yang dapat mengonfirmasi pembayaran.");
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { payment: true },
  });

  if (!invoice || !invoice.payment) {
    return { error: "Data pembayaran tidak ditemukan." };
  }

  const receiptQr = `KOSAPP-${invoice.invoiceNumber}-${Date.now()}`;

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: invoice.payment!.id },
      data: {
        confirmedAt: new Date(),
        confirmedBy: user.id,
        receiptQr,
      },
    });

    await tx.invoice.update({
      where: { id: invoice.id },
      data: { status: InvoiceStatus.PAID },
    });
  });

  revalidatePath("/dashboard/payments");
  revalidatePath("/portal/invoices");
  return { success: true };
}
