"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { InvoiceStatus, Role } from "@prisma/client";

export async function uploadPaymentProofAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.TENANT) {
    throw new Error("Unauthorized");
  }

  const invoiceId = String(formData.get("invoiceId") || "");
  const proofFile = formData.get("proof") as File | null;

  if (!invoiceId || !proofFile || proofFile.size === 0) {
    return { error: "Pilih file bukti transfer terlebih dahulu." };
  }

  if (proofFile.size > 5 * 1024 * 1024) {
    return { error: "Ukuran file maksimal 5MB." };
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { booking: true },
  });

  if (!invoice || invoice.booking.userId !== user.id) {
    return { error: "Tagihan tidak ditemukan." };
  }

  if (invoice.status === InvoiceStatus.PAID) {
    return { error: "Tagihan ini sudah lunas." };
  }

  const supabase = await createClient();
  const ext = proofFile.name.split(".").pop() || "jpg";
  const filePath = `${user.id}/${invoice.invoiceNumber}-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("payment-proofs")
    .upload(filePath, proofFile, { upsert: true });

  if (uploadError) {
    return { error: `Gagal mengupload bukti: ${uploadError.message}` };
  }

  const { data: publicData } = supabase.storage
    .from("payment-proofs")
    .getPublicUrl(filePath);

  await prisma.$transaction(async (tx) => {
    await tx.payment.upsert({
      where: { invoiceId: invoice.id },
      update: { proofUrl: publicData.publicUrl },
      create: {
        invoiceId: invoice.id,
        proofUrl: publicData.publicUrl,
      },
    });

    await tx.invoice.update({
      where: { id: invoice.id },
      data: { status: InvoiceStatus.PENDING_CONFIRMATION },
    });
  });

  revalidatePath("/portal/invoices");
  revalidatePath("/dashboard/payments");
  return { success: true };
}
