import { prisma } from "@/lib/prisma";
import { updateMaintenanceStatusAction } from "./actions";
import { MaintenanceStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const statusVariant: Record<
  MaintenanceStatus,
  "destructive" | "warning" | "default" | "success"
> = {
  PENDING: "destructive",
  SURVEYED: "warning",
  IN_PROGRESS: "default",
  RESOLVED: "success",
};

const statusOptions: { value: MaintenanceStatus; label: string }[] = [
  { value: MaintenanceStatus.PENDING, label: "Menunggu" },
  { value: MaintenanceStatus.SURVEYED, label: "Disurvei" },
  { value: MaintenanceStatus.IN_PROGRESS, label: "Dikerjakan" },
  { value: MaintenanceStatus.RESOLVED, label: "Selesai" },
];

export default async function DashboardMaintenancePage() {
  const requests = await prisma.maintenanceRequest.findMany({
    include: {
      room: true,
      user: true,
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">
          Maintenance Desk (Komplain Fasilitas)
        </h1>
        <p className="text-sm text-zinc-500">
          Pantau antrean laporan kerusakan dari penyewa dan perbarui progres pengerjaan.
        </p>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-zinc-500">
            Tidak ada laporan kerusakan saat ini.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {requests.map((r) => (
            <Card key={r.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{r.title}</CardTitle>
                    <CardDescription>
                      {r.room.name} (No. {r.room.number}) · Pelapor: {r.user.name}
                    </CardDescription>
                  </div>
                  <Badge variant={statusVariant[r.status]}>{r.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-zinc-600">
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

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {statusOptions.map((opt) => (
                    <form
                      key={opt.value}
                      action={async () => {
                        "use server";
                        await updateMaintenanceStatusAction(r.id, opt.value);
                      }}
                    >
                      <Button
                        type="submit"
                        size="sm"
                        variant={r.status === opt.value ? "default" : "outline"}
                        disabled={r.status === opt.value}
                      >
                        {opt.label}
                      </Button>
                    </form>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
