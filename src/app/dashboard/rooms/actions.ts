"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { Role, RoomStatus } from "@prisma/client";

async function requireOwner() {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.OWNER) {
    throw new Error("Forbidden: hanya pemilik kos yang dapat melakukan aksi ini.");
  }
  return user;
}

export async function createRoomAction(formData: FormData) {
  await requireOwner();

  const name = String(formData.get("name") || "").trim();
  const number = String(formData.get("number") || "").trim();
  const floor = parseInt(String(formData.get("floor") || "1"), 10);
  const sizeM2 = parseFloat(String(formData.get("sizeM2") || "0"));
  const description = String(formData.get("description") || "").trim();
  const videoUrl = String(formData.get("videoUrl") || "").trim() || null;
  const depositAmount = parseFloat(String(formData.get("depositAmount") || "500000"));

  const facilitiesRaw = String(formData.get("facilities") || "");
  const facilities = facilitiesRaw
    .split(",")
    .map((f) => f.trim())
    .filter(Boolean);

  const rulesRaw = String(formData.get("houseRules") || "");
  const rules = rulesRaw
    .split("\n")
    .map((r) => r.trim())
    .filter(Boolean);

  const pricings = [
    { durationMonths: 1, pricePerMonth: parseFloat(String(formData.get("price1") || "0")) },
    { durationMonths: 3, pricePerMonth: parseFloat(String(formData.get("price3") || "0")) },
    { durationMonths: 6, pricePerMonth: parseFloat(String(formData.get("price6") || "0")) },
    { durationMonths: 12, pricePerMonth: parseFloat(String(formData.get("price12") || "0")) },
  ].filter((p) => p.pricePerMonth > 0);

  if (!name || !number || isNaN(floor) || isNaN(sizeM2) || pricings.length === 0) {
    return { error: "Nama, nomor kamar, lantai, luas, dan minimal 1 harga wajib diisi." };
  }

  const files = formData.getAll("photos") as File[];
  const validFiles = files.filter((f) => f && f.size > 0).slice(0, 5);

  const uploadedUrls: string[] = [];
  if (validFiles.length > 0) {
    const supabase = await createClient();
    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      if (file.size > 5 * 1024 * 1024) {
        return { error: `Foto ${file.name} melebihi batas 5MB.` };
      }
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${number}/photo-${Date.now()}-${i}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("room-photos")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        return { error: `Gagal upload foto: ${uploadError.message}` };
      }

      const { data: publicData } = supabase.storage
        .from("room-photos")
        .getPublicUrl(filePath);
      uploadedUrls.push(publicData.publicUrl);
    }
  }

  await prisma.room.create({
    data: {
      name,
      number,
      floor,
      sizeM2,
      description: description || null,
      videoUrl,
      depositAmount,
      status: RoomStatus.AVAILABLE,
      facilities: {
        create: facilities.map((f) => ({ name: f })),
      },
      houseRules: {
        create: rules.map((r) => ({ rule: r })),
      },
      pricings: {
        create: pricings.map((p) => ({
          durationMonths: p.durationMonths,
          pricePerMonth: p.pricePerMonth,
        })),
      },
      photos: {
        create: uploadedUrls.map((url, idx) => ({ url, order: idx })),
      },
    },
  });

  revalidatePath("/dashboard/rooms");
  return { success: true };
}

export async function toggleRoomMaintenanceAction(roomId: string) {
  await requireOwner();

  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room) {
    return { error: "Kamar tidak ditemukan." };
  }

  if (room.status === RoomStatus.OCCUPIED || room.status === RoomStatus.PENDING) {
    return { error: "Kamar yang sedang dipesan atau terisi tidak bisa diubah ke maintenance." };
  }

  const nextStatus =
    room.status === RoomStatus.MAINTENANCE
      ? RoomStatus.AVAILABLE
      : RoomStatus.MAINTENANCE;

  await prisma.room.update({
    where: { id: roomId },
    data: { status: nextStatus },
  });

  revalidatePath("/dashboard/rooms");
  return { success: true, status: nextStatus };
}

export async function deleteRoomAction(roomId: string) {
  await requireOwner();

  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room) {
    return { error: "Kamar tidak ditemukan." };
  }

  if (room.status === RoomStatus.OCCUPIED || room.status === RoomStatus.PENDING) {
    return { error: "Tidak dapat menghapus kamar yang sedang dipesan atau terisi." };
  }

  await prisma.room.delete({ where: { id: roomId } });
  revalidatePath("/dashboard/rooms");
  return { success: true };
}
