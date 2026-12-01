import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createMaintenanceAction } from "./actions";
import { BookingStatus, MaintenanceStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const statusVariant: Record<
  MaintenanceStatus,
  "destructive" | "warning" | "default" | "success"
> = {
  PENDING: "destructive",
  SURVEYED: "warning",
  IN_PROGRESS: "default",
  RESOLVED: "success",
};

const statusLabel: Record<MaintenanceStatus, string> = {
  PENDING: "Menunggu",
  SURVEYED: "Disurvei",
  IN_PROGRESS: "Sedang Dikerjakan",
  RESOLVED: "Selesai",
};

export default async function TenantMaintenancePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const activeBookings = await prisma.booking.findMany({
    where: { userId: user.id, status: BookingStatus.ACTIVE },
    include: { room: true },
  });

  const requests = await prisma.maintenanceRequest.findMany({
    where: { userId: user.id },
    include: { room: true },
    orderBy: { createdAt: "desc" },
  });

  async function handleCreate(formData: FormData) {
    "use server";
    await createMaintenanceAction(formData);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">
          Pusat Laporan Kerusakan
        </h1>
        <p className="text-sm text-zinc-500">
          Laporkan kendala fasilitas kamar Anda dan pantau progres perbaikannya.
        </p>
      </div>

      {activeBookings.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Buat Laporan Baru</CardTitle>
            <CardDescription>
              Sertakan deskripsi jelas dan foto kendala agar cepat ditangani.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={handleCreate} className="space-y-3">
              <div>
                <label className="text-sm font-medium text-zinc-700">Kamar</label>
                <select
                  name="roomId"
                  required
                  className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm"
                >
                  {activeBookings.map((b) => (
                    <option key={b.room.id} value={b.room.id}>
                      {b.room.name} (No. {b.room.number})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-zinc-700">
                  Judul Masalah
                </label>
                <Input
                  name="title"
                  placeholder="Contoh: AC tidak dingin / Keran air bocor"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-zinc-700">
                  Deskripsi Detail
                </label>
                <textarea
                  name="description"
                  rows={3}
                  required
                  className="w-full rounded-md border border-zinc-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Jelaskan kondisi kerusakan..."
                />
              </div>
              <div>
                <label className="text-sm font-medium text-zinc-700">
                  Foto Bukti (Opsional, Max 5MB)
                </label>
                <Input
                  name="photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                />
              </div>
              <Button type="submit">Kirim Laporan</Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-6 text-sm text-zinc-500">
            Fitur pelaporan tersedia setelah Anda memiliki kontrak sewa kamar yang aktif.
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-zinc-900">
          Riwayat Laporan Anda
        </h2>
        {requests.length === 0 ? (
          <p className="text-sm text-zinc-500">Belum ada laporan kerusakan.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requests.map((r) => (
              <Card key={r.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{r.title}</CardTitle>
                      <CardDescription>
                        {r.room.name} ·{" "}
                        {new Date(r.createdAt).toLocaleDateString("id-ID")}
                      </CardDescription>
                    </div>
                    <Badge variant={statusVariant[r.status]}>
                      {statusLabel[r.status]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-zinc-600">
                  <p>{r.description}</p>
                  {r.photoUrl && (
                    <a
                      href={r.photoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-indigo-600 hover:underline block"
                    >
                      Lihat Foto Kendala →
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
