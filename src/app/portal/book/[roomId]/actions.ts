"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BookingStatus, Role, RoomStatus } from "@prisma/client";

export async function createBookingAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.TENANT) {
    throw new Error("Hanya penyewa yang dapat membuat pemesanan.");
  }

  const roomId = String(formData.get("roomId") || "");
  const durationMonths = parseInt(String(formData.get("durationMonths") || "0"), 10);
  const startDateRaw = String(formData.get("startDate") || "");
  const agreedToRules = formData.get("agreedToRules") === "on";

  if (!roomId || ![1, 3, 6, 12].includes(durationMonths) || !startDateRaw) {
    return { error: "Data pemesanan tidak lengkap atau durasi tidak valid." };
  }

  if (!agreedToRules) {
    return { error: "Anda harus menyetujui E-Agreement aturan kos sebelum memesan." };
  }

  const startDate = new Date(startDateRaw);
  if (isNaN(startDate.getTime())) {
    return { error: "Tanggal mulai sewa tidak valid." };
  }

  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + durationMonths);

  const result = await prisma.$transaction(async (tx) => {
    const room = await tx.room.findUnique({
      where: { id: roomId },
      include: { pricings: true },
    });

    if (!room) {
      return { error: "Kamar tidak ditemukan." };
    }

    if (room.status !== RoomStatus.AVAILABLE) {
      return { error: "Maaf, kamar ini sudah dipesan atau tidak tersedia." };
    }

    const pricing = room.pricings.find((p) => p.durationMonths === durationMonths);
    if (!pricing) {
      return { error: "Tarif untuk durasi yang dipilih tidak tersedia." };
    }

    const totalRent = Number(pricing.pricePerMonth) * durationMonths;

    await tx.booking.create({
      data: {
        roomId: room.id,
        userId: user.id,
        durationMonths,
        startDate,
        endDate,
        totalAmount: totalRent,
        depositAmount: room.depositAmount,
        agreedToRules: true,
        status: BookingStatus.PENDING,
      },
    });

    await tx.room.update({
      where: { id: room.id },
      data: { status: RoomStatus.PENDING },
    });

    return { success: true };
  });

  if (result.error) {
    return result;
  }

  revalidatePath("/");
  revalidatePath("/portal");
  redirect("/portal?booked=1");
}
