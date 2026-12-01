import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";
import {
  createRoomAction,
  deleteRoomAction,
  toggleRoomMaintenanceAction,
} from "./actions";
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
import { RoomStatus } from "@prisma/client";

const statusVariant: Record<
  RoomStatus,
  "success" | "warning" | "default" | "destructive"
> = {
  AVAILABLE: "success",
  PENDING: "warning",
  OCCUPIED: "default",
  MAINTENANCE: "destructive",
};

const statusLabel: Record<RoomStatus, string> = {
  AVAILABLE: "Tersedia",
  PENDING: "Dipesan",
  OCCUPIED: "Terisi",
  MAINTENANCE: "Maintenance",
};

export default async function DashboardRoomsPage() {
  const rooms = await prisma.room.findMany({
    include: {
      facilities: true,
      pricings: { orderBy: { durationMonths: "asc" } },
      photos: { orderBy: { order: "asc" } },
    },
    orderBy: { number: "asc" },
  });

  async function handleCreate(formData: FormData) {
    "use server";
    await createRoomAction(formData);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Manajemen Kamar</h1>
        <p className="text-sm text-zinc-500">
          Tambah kamar, atur harga diskon per durasi, upload foto, dan kelola status.
        </p>
      </div>

      {/* Form Tambah Kamar */}
      <Card>
        <CardHeader>
          <CardTitle>Tambah Kamar Baru</CardTitle>
          <CardDescription>
            Lengkapi informasi kamar, harga bertingkat (1/3/6/12 bulan), dan maksimal 5 foto.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-zinc-700">Nama Kamar</label>
              <Input name="name" placeholder="Kamar Deluxe 102" required />
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-700">Nomor Kamar</label>
              <Input name="number" placeholder="102" required />
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-700">Lantai</label>
              <Input name="floor" type="number" defaultValue={1} min={1} required />
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-700">Luas (m²)</label>
              <Input name="sizeM2" type="number" step="0.5" defaultValue={12} required />
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-700">Uang Jaminan / Deposit (Rp)</label>
              <Input name="depositAmount" type="number" defaultValue={500000} required />
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-700">Link Video / Virtual Tour (Opsional)</label>
              <Input name="videoUrl" type="url" placeholder="https://youtube.com/..." />
            </div>

            <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-700">Harga 1 Bln /bln</label>
                <Input name="price1" type="number" placeholder="1200000" required />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700">Harga 3 Bln /bln</label>
                <Input name="price3" type="number" placeholder="1150000" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700">Harga 6 Bln /bln</label>
                <Input name="price6" type="number" placeholder="1100000" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700">Harga 12 Bln /bln</label>
                <Input name="price12" type="number" placeholder="1000000" />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium text-zinc-700">
                Fasilitas (pisahkan dengan koma)
              </label>
              <Input
                name="facilities"
                placeholder="AC, WiFi 100Mbps, Kamar Mandi Dalam, Kasur, Lemari"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium text-zinc-700">
                Aturan Kos / House Rules (1 aturan per baris)
              </label>
              <textarea
                name="houseRules"
                rows={3}
                className="w-full rounded-md border border-zinc-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Dilarang merokok di kamar&#10;Jam tenang 22.00 WIB"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium text-zinc-700">Deskripsi Kamar</label>
              <textarea
                name="description"
                rows={2}
                className="w-full rounded-md border border-zinc-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Deskripsi singkat keunggulan kamar..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium text-zinc-700">
                Foto Kamar (Max 5 foto, JPG/PNG/WebP)
              </label>
              <Input
                name="photos"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
              />
            </div>

            <div className="md:col-span-2">
              <Button type="submit" className="w-full md:w-auto">
                Simpan Kamar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Daftar Kamar */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms.map((room) => {
          const basePrice = room.pricings[0]?.pricePerMonth;
          return (
            <Card key={room.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle>{room.name}</CardTitle>
                    <CardDescription>
                      No. {room.number} · Lt. {room.floor} · {room.sizeM2} m²
                    </CardDescription>
                  </div>
                  <Badge variant={statusVariant[room.status]}>
                    {statusLabel[room.status]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {basePrice && (
                  <p className="text-lg font-semibold text-indigo-600">
                    {formatRupiah(Number(basePrice))}{" "}
                    <span className="text-xs font-normal text-zinc-500">/bulan</span>
                  </p>
                )}
                <div className="flex flex-wrap gap-1">
                  {room.facilities.map((f) => (
                    <Badge key={f.id} variant="secondary">
                      {f.name}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-zinc-500">
                  {room.photos.length} foto · Deposit {formatRupiah(Number(room.depositAmount))}
                </p>

                <div className="flex gap-2 pt-2">
                  <form
                    action={async () => {
                      "use server";
                      await toggleRoomMaintenanceAction(room.id);
                    }}
                  >
                    <Button
                      type="submit"
                      size="sm"
                      variant="outline"
                      disabled={
                        room.status === RoomStatus.OCCUPIED ||
                        room.status === RoomStatus.PENDING
                      }
                    >
                      {room.status === RoomStatus.MAINTENANCE
                        ? "Set Tersedia"
                        : "Set Maintenance"}
                    </Button>
                  </form>

                  <form
                    action={async () => {
                      "use server";
                      await deleteRoomAction(room.id);
                    }}
                  >
                    <Button
                      type="submit"
                      size="sm"
                      variant="destructive"
                      disabled={
                        room.status === RoomStatus.OCCUPIED ||
                        room.status === RoomStatus.PENDING
                      }
                    >
                      Hapus
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
