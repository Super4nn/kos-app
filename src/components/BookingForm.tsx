"use client";

import { useState } from "react";
import { createBookingAction } from "@/app/portal/book/[roomId]/actions";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, ShieldCheck } from "lucide-react";

interface BookingFormProps {
  roomId: string;
  depositAmount: number;
  pricings: { durationMonths: number; pricePerMonth: number }[];
  houseRules: { id: string; rule: string }[];
}

export function BookingForm({
  roomId,
  depositAmount,
  pricings,
  houseRules,
}: BookingFormProps) {
  const [selectedDuration, setSelectedDuration] = useState<number>(
    pricings[0]?.durationMonths ?? 1
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activePricing = pricings.find(
    (p) => p.durationMonths === selectedDuration
  );
  const monthlyRate = activePricing?.pricePerMonth ?? 0;
  const totalRent = monthlyRate * selectedDuration;
  const grandTotalFirstPayment = monthlyRate + depositAmount;

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    const res = await createBookingAction(formData);
    if (res?.error) {
      setError(res.error);
      setSubmitting(false);
    }
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <form action={handleSubmit} className="space-y-6">
      <input type="hidden" name="roomId" value={roomId} />

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Pilihan Durasi */}
      <div>
        <label className="text-sm font-semibold text-zinc-800 block mb-2">
          1. Pilih Durasi Kontrak Sewa
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {pricings.map((p) => {
            const isSelected = p.durationMonths === selectedDuration;
            return (
              <label
                key={p.durationMonths}
                className={`cursor-pointer rounded-xl border p-3 text-center transition-all ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600/20"
                    : "border-zinc-200 bg-white hover:border-zinc-300"
                }`}
              >
                <input
                  type="radio"
                  name="durationMonths"
                  value={p.durationMonths}
                  checked={isSelected}
                  onChange={() => setSelectedDuration(p.durationMonths)}
                  className="sr-only"
                />
                <p className="text-xs font-medium text-zinc-500">
                  {p.durationMonths} Bulan
                </p>
                <p className="text-sm font-bold text-indigo-600 mt-0.5">
                  {formatRupiah(p.pricePerMonth)}
                </p>
                <p className="text-[11px] text-zinc-400">/bulan</p>
              </label>
            );
          })}
        </div>
      </div>

      {/* Tanggal Mulai */}
      <div>
        <label className="text-sm font-semibold text-zinc-800 block mb-2">
          2. Tanggal Mulai Masuk
        </label>
        <Input
          type="date"
          name="startDate"
          min={today}
          defaultValue={today}
          required
        />
      </div>

      {/* Kalkulator Rincian Biaya */}
      <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 space-y-2 text-sm">
        <p className="font-semibold text-zinc-900 mb-2">Rincian Estimasi Biaya</p>
        <div className="flex justify-between text-zinc-600">
          <span>
            Sewa ({selectedDuration} bulan × {formatRupiah(monthlyRate)})
          </span>
          <span className="font-medium text-zinc-900">
            {formatRupiah(totalRent)}
          </span>
        </div>
        <div className="flex justify-between text-zinc-600">
          <span>Uang Jaminan / Deposit (Dikembalikan saat selesai)</span>
          <span className="font-medium text-zinc-900">
            {formatRupiah(depositAmount)}
          </span>
        </div>
        <div className="border-t border-zinc-200 pt-2 mt-2 flex justify-between font-bold text-zinc-950">
          <span>Estimasi Pembayaran Awal (Bulan ke-1 + Deposit)</span>
          <span className="text-indigo-600">
            {formatRupiah(grandTotalFirstPayment)}
          </span>
        </div>
      </div>

      {/* E-Agreement Aturan Kos */}
      <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-sm text-zinc-900">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          E-Agreement: Aturan Kos
        </div>
        {houseRules.length > 0 ? (
          <ul className="space-y-1.5 text-xs text-zinc-600">
            {houseRules.map((hr) => (
              <li key={hr.id} className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                <span>{hr.rule}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-zinc-500">
            Menjaga ketenangan, kebersihan, dan keamanan bersama di lingkungan kos.
          </p>
        )}

        <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
          <input
            type="checkbox"
            name="agreedToRules"
            required
            className="mt-1 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-xs text-zinc-700 leading-relaxed">
            Saya telah membaca, memahami, dan menyetujui seluruh aturan kos di atas sebagai perjanjian sewa digital.
          </span>
        </label>
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={submitting}>
        {submitting ? "Mengirim Pemesanan..." : "Ajukan Pemesanan Kamar"}
      </Button>
    </form>
  );
}
