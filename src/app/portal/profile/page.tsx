import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { updateProfileAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  async function handleSubmit(formData: FormData) {
    "use server";
    await updateProfileAction(formData);
  }

  return (
    <Card className="max-w-xl mx-auto">
      <CardHeader>
        <CardTitle>Profil & Verifikasi Identitas</CardTitle>
        <CardDescription>
          Lengkapi nomor WhatsApp dan foto KTP/KTM Anda sebelum memesan kamar.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-zinc-700">Email</label>
            <Input value={user.email} disabled />
          </div>
          <div>
            <label className="text-sm font-medium text-zinc-700">
              Nama Lengkap
            </label>
            <Input name="name" defaultValue={user.name} required />
          </div>
          <div>
            <label className="text-sm font-medium text-zinc-700">
              Nomor WhatsApp Aktif
            </label>
            <Input
              name="phone"
              type="tel"
              placeholder="+6281234567890"
              defaultValue={user.phone || ""}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-zinc-700">
              Upload Foto KTP / KTM (Max 5MB)
            </label>
            <Input
              name="idCard"
              type="file"
              accept="image/jpeg,image/png,image/webp"
            />
            {user.idCardUrl && (
              <p className="mt-1 text-xs text-emerald-600">
                ✓ Berkas KTP sudah tersimpan.
              </p>
            )}
          </div>
          <Button type="submit" className="w-full">
            Simpan Profil
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
