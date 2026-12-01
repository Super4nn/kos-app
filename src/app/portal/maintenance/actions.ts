"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { BookingStatus, MaintenanceStatus, Role } from "@prisma/client";

export async function createMaintenanceAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.TENANT) {
    throw new Error("Unauthorized");
  }

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const roomId = String(formData.get("roomId") || "");
  const photoFile = formData.get("photo") as File | null;

  if (!title || !description || !roomId) {
    return { error: "Judul, kamar, dan deskripsi masalah wajib diisi." };
  }

  const activeBooking = await prisma.booking.findFirst({
    where: {
      userId: user.id,
      roomId,
      status: BookingStatus.ACTIVE,
    },
  });

  if (!activeBooking) {
    return { error: "Anda hanya dapat melaporkan kerusakan untuk kamar yang sedang Anda sewa aktif." };
  }

  let photoUrl: string | null = null;
  if (photoFile && photoFile.size > 0) {
    if (photoFile.size > 5 * 1024 * 1024) {
      return { error: "Ukuran foto maksimal 5MB." };
    }

    const supabase = await createClient();
    const ext = photoFile.name.split(".").pop() || "jpg";
    const filePath = `${roomId}/issue-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("maintenance-photos")
      .upload(filePath, photoFile, { upsert: true });

    if (!uploadError) {
      const { data: publicData } = supabase.storage
        .from("maintenance-photos")
        .getPublicUrl(filePath);
      photoUrl = publicData.publicUrl;
    }
  }

  await prisma.maintenanceRequest.create({
    data: {
      title,
      description,
      photoUrl,
      roomId,
      userId: user.id,
      status: MaintenanceStatus.PENDING,
    },
  });

  revalidatePath("/portal/maintenance");
  revalidatePath("/dashboard/maintenance");
  return { success: true };
}
