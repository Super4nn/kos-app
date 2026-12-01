import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { RoomStatus } from "@prisma/client";
import { BookingForm } from "@/components/BookingForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";

export default async function BookRoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;

  const room = await prisma.room.findUnique({
    where: { id: roomId },
    include: {
      pricings: { orderBy: { durationMonths: "asc" } },
      houseRules: true,
      facilities: true,
    },
  });

  if (!room) {
    notFound();
  }

  if (room.status !== RoomStatus.AVAILABLE) {
    redirect("/?unavailable=1");
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/"
        className="inline-flex items-center text-sm text-zinc-500 hover:text-zinc-900"
      >
        <ArrowLeft className="w-4 h-4 mr-1.5" />
        Kembali ke Katalog
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle className="text-xl">Pesan {room.name}</CardTitle>
              <CardDescription>
                No. {room.number} · Lantai {room.floor} · {room.sizeM2} m²
              </CardDescription>
            </div>
            <Badge variant="success">Tersedia</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <BookingForm
            roomId={room.id}
            depositAmount={Number(room.depositAmount)}
            pricings={room.pricings.map((p) => ({
              durationMonths: p.durationMonths,
              pricePerMonth: Number(p.pricePerMonth),
            }))}
            houseRules={room.houseRules.map((hr) => ({
              id: hr.id,
              rule: hr.rule,
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
