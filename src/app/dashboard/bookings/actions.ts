"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BookingStatus, InvoiceStatus, Role, RoomStatus } from "@prisma/client";

async function requireOwner() {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.OWNER) {
    throw new Error("Forbidden: hanya pemilik kos yang dapat melakukan aksi ini.");
  }
  return user;
}

export async function approveBookingAction(bookingId: string) {
  await requireOwner();

  const result = await prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { room: true },
    });

    if (!booking) {
      return { error: "Pemesanan tidak ditemukan." };
    }

    if (booking.status !== BookingStatus.PENDING) {
      return { error: "Hanya pemesanan berstatus PENDING yang dapat disetujui." };
    }

    await tx.booking.update({
      where: { id: booking.id },
      data: { status: BookingStatus.ACTIVE },
    });

    await tx.room.update({
      where: { id: booking.roomId },
      data: { status: RoomStatus.OCCUPIED },
    });

    const monthlyAmount = Number(booking.totalAmount) / booking.durationMonths;
    const invoicesToCreate = [];

    for (let i = 0; i < booking.durationMonths; i++) {
      const dueDate = new Date(booking.startDate);
      dueDate.setMonth(dueDate.getMonth() + i);

      const invoiceNumber = `INV-${booking.room.number}-${booking.id
        .slice(0, 6)
        .toUpperCase()}-M${i + 1}`;

      invoicesToCreate.push({
        bookingId: booking.id,
        invoiceNumber,
        monthNumber: i + 1,
        dueDate,
        amount: monthlyAmount,
        status: InvoiceStatus.UNPAID,
      });
    }

    await tx.invoice.createMany({
      data: invoicesToCreate,
    });

    return { success: true };
  });

  if (result.error) {
    return result;
  }

  revalidatePath("/dashboard/bookings");
  revalidatePath("/dashboard/rooms");
  revalidatePath("/portal");
  revalidatePath("/");
  return { success: true };
}

export async function rejectBookingAction(bookingId: string) {
  await requireOwner();

  const result = await prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return { error: "Pemesanan tidak ditemukan." };
    }

    if (booking.status !== BookingStatus.PENDING) {
      return { error: "Hanya pemesanan berstatus PENDING yang dapat ditolak." };
    }

    await tx.booking.update({
      where: { id: booking.id },
      data: { status: BookingStatus.REJECTED },
    });

    await tx.room.update({
      where: { id: booking.roomId },
      data: { status: RoomStatus.AVAILABLE },
    });

    return { success: true };
  });

  if (result.error) {
    return result;
  }

  revalidatePath("/dashboard/bookings");
  revalidatePath("/dashboard/rooms");
  revalidatePath("/portal");
  revalidatePath("/");
  return { success: true };
}
