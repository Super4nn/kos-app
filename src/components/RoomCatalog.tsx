"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Check, Expand, MapPin, Sparkles, X } from "lucide-react";

export interface RoomItem {
  id: string;
  name: string;
  number: string;
  floor: number;
  sizeM2: number;
  description: string | null;
  depositAmount: number;
  facilities: { id: string; name: string }[];
  photos: { id: string; url: string; order: number }[];
  pricings: { id: string; durationMonths: number; pricePerMonth: number }[];
  houseRules: { id: string; rule: string }[];
}

export function RoomCatalog({ rooms }: { rooms: RoomItem[] }) {
  const [floorFilter, setFloorFilter] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [facilityQuery, setFacilityQuery] = useState<string>("");
  const [lightboxRoom, setLightboxRoom] = useState<RoomItem | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);

  const floors = useMemo(
    () => Array.from(new Set(rooms.map((r) => r.floor))).sort((a, b) => a - b),
    [rooms]
  );

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (floorFilter !== "all" && room.floor !== Number(floorFilter)) {
        return false;
      }
      const monthlyPrice = room.pricings[0]?.pricePerMonth ?? 0;
      if (maxPrice && monthlyPrice > Number(maxPrice)) {
        return false;
      }
      if (facilityQuery.trim()) {
        const q = facilityQuery.toLowerCase();
        const hasMatch =
          room.name.toLowerCase().includes(q) ||
          room.facilities.some((f) => f.name.toLowerCase().includes(q));
        if (!hasMatch) return false;
      }
      return true;
    });
  }, [rooms, floorFilter, maxPrice, facilityQuery]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="text-xs font-medium text-zinc-600 mb-1 block">
              Cari Fasilitas / Nama Kamar
            </label>
            <Input
              placeholder="Contoh: AC, WiFi, Deluxe..."
              value={facilityQuery}
              onChange={(e) => setFacilityQuery(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-600 mb-1 block">
              Lantai
            </label>
            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Semua Lantai</option>
              {floors.map((f) => (
                <option key={f} value={String(f)}>
                  Lantai {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-600 mb-1 block">
              Budget Maksimal / Bulan (Rp)
            </label>
            <Input
              type="number"
              placeholder="Misal: 1200000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setFloorFilter("all");
              setMaxPrice("");
              setFacilityQuery("");
            }}
          >
            Reset Filter
          </Button>
        </div>
      </div>

      {/* Room Grid */}
      {filteredRooms.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-zinc-300 bg-white">
          <p className="text-zinc-500">
            Tidak ada kamar tersedia yang sesuai filter Anda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => {
            const coverPhoto =
              room.photos[0]?.url ||
              "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80";
            const lowestPrice = room.pricings.reduce(
              (min, p) => (p.pricePerMonth < min ? p.pricePerMonth : min),
              room.pricings[0]?.pricePerMonth ?? 0
            );

            return (
              <Card
                key={room.id}
                className="overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="relative h-52 bg-zinc-100 group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverPhoto}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge variant="success">Tersedia</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxRoom(room);
                        setActivePhotoIdx(0);
                      }}
                      className="absolute bottom-3 right-3 rounded-lg bg-black/60 text-white px-2.5 py-1.5 text-xs font-medium flex items-center gap-1 opacity-90 hover:opacity-100"
                    >
                      <Expand className="w-3.5 h-3.5" />
                      Lihat Foto ({room.photos.length || 1})
                    </button>
                  </div>

                  <CardHeader>
                    <CardTitle>{room.name}</CardTitle>
                    <p className="text-xs text-zinc-500">
                      No. {room.number} · Lantai {room.floor} · Luas {room.sizeM2} m²
                    </p>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-xs text-zinc-500">Mulai dari</p>
                      <p className="text-xl font-bold text-indigo-600">
                        {formatRupiah(lowestPrice)}
                        <span className="text-xs font-normal text-zinc-500">
                          {" "}
                          /bulan
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {room.facilities.slice(0, 5).map((f) => (
                        <Badge key={f.id} variant="secondary">
                          {f.name}
                        </Badge>
                      ))}
                      {room.facilities.length > 5 && (
                        <Badge variant="outline">
                          +{room.facilities.length - 5} lainnya
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="pt-2">
                  <Link href={`/portal/book/${room.id}`} className="w-full">
                    <Button className="w-full">Pesan Kamar Ini</Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxRoom && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
              <div>
                <h3 className="font-semibold text-lg">{lightboxRoom.name}</h3>
                <p className="text-xs text-zinc-500">
                  No. {lightboxRoom.number} · Lantai {lightboxRoom.floor} ·{" "}
                  {lightboxRoom.sizeM2} m²
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxRoom(null)}
                className="p-2 rounded-lg hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Foto utama */}
              <div className="relative h-72 md:h-96 rounded-xl overflow-hidden bg-zinc-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    lightboxRoom.photos[activePhotoIdx]?.url ||
                    "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80"
                  }
                  alt={lightboxRoom.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {lightboxRoom.photos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {lightboxRoom.photos.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`h-16 w-24 rounded-lg overflow-hidden border-2 shrink-0 ${
                        idx === activePhotoIdx
                          ? "border-indigo-600"
                          : "border-transparent opacity-70"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {lightboxRoom.description && (
                <p className="text-sm text-zinc-600">{lightboxRoom.description}</p>
              )}

              {/* Harga per durasi */}
              <div>
                <h4 className="text-sm font-semibold mb-2">
                  Pilihan Harga Sewa (Makin Lama Makin Hemat)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {lightboxRoom.pricings.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-lg border border-zinc-200 p-2.5 text-center"
                    >
                      <p className="text-xs text-zinc-500">
                        {p.durationMonths} Bulan
                      </p>
                      <p className="text-sm font-bold text-indigo-600">
                        {formatRupiah(p.pricePerMonth)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aturan Kos */}
              {lightboxRoom.houseRules.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">Aturan Kos</h4>
                  <ul className="space-y-1 text-sm text-zinc-600">
                    {lightboxRoom.houseRules.map((r) => (
                      <li key={r.id} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                        {r.rule}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setLightboxRoom(null)}>
                Tutup
              </Button>
              <Link href={`/portal/book/${lightboxRoom.id}`}>
                <Button>
                  <Sparkles className="w-4 h-4 mr-1.5" />
                  Pesan Kamar Ini
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
