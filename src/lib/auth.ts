import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";

/**
 * Mengambil user yang sedang login dari Supabase Auth lalu menyinkronkannya
 * ke tabel User di Prisma (membuat record TENANT baru jika belum ada).
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser || !authUser.email) {
    return null;
  }

  const dbUser = await prisma.user.upsert({
    where: { email: authUser.email },
    update: {},
    create: {
      id: authUser.id,
      email: authUser.email,
      name:
        authUser.user_metadata?.full_name ||
        authUser.user_metadata?.name ||
        authUser.email.split("@")[0],
      role: Role.TENANT,
    },
  });

  return dbUser;
}
