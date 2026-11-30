"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function updateProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const idCardFile = formData.get("idCard") as File | null;

  if (!name || !phone) {
    return { error: "Nama dan nomor WhatsApp wajib diisi." };
  }

  let idCardUrl = user.idCardUrl;

  if (idCardFile && idCardFile.size > 0) {
    if (idCardFile.size > 5 * 1024 * 1024) {
      return { error: "Ukuran file KTP maksimal 5MB." };
    }

    const supabase = await createClient();
    const ext = idCardFile.name.split(".").pop() || "jpg";
    const filePath = `${user.id}/ktp-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("identity-cards")
      .upload(filePath, idCardFile, { upsert: true });

    if (uploadError) {
      return { error: `Gagal mengupload KTP: ${uploadError.message}` };
    }

    idCardUrl = filePath;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      phone,
      idCardUrl,
    },
  });

  revalidatePath("/portal/profile");
  return { success: true };
}
