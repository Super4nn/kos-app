import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Role } from "@prisma/client";

export const instant = false;

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role === Role.OWNER) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white px-6 py-3 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-6">
          <Link href="/portal" className="font-bold text-lg text-indigo-600">
            KosApp Portal
          </Link>
          <nav className="flex flex-wrap gap-4 text-sm font-medium text-zinc-600">
            <Link href="/portal" className="hover:text-zinc-900">
              Beranda
            </Link>
            <Link href="/portal/invoices" className="hover:text-zinc-900">
              Tagihan
            </Link>
            <Link href="/portal/maintenance" className="hover:text-zinc-900">
              Lapor Kerusakan
            </Link>
            <Link href="/portal/profile" className="hover:text-zinc-900">
              Profil & KTP
            </Link>
          </nav>
        </div>
        <span className="text-sm text-zinc-500">{user.name}</span>
      </header>
      <main className="mx-auto max-w-5xl p-6">{children}</main>
    </div>
  );
}
