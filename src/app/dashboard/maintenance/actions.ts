"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MaintenanceStatus, Role } from "@prisma/client";

export async function updateMaintenanceStatusAction(
  requestId: string,
  status: MaintenanceStatus
) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.OWNER) {
    throw new Error("Forbidden");
  }

  await prisma.maintenanceRequest.update({
    where: { id: requestId },
    data: { status },
  });

  revalidatePath("/dashboard/maintenance");
  revalidatePath("/portal/maintenance");
  return { success: true };
}
