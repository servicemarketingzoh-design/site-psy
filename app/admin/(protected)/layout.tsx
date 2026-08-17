import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { deconnecterAdmin } from "@/app/admin/actions";

const LIENS = [
  { href: "/admin/dashboard", label: "Tableau de bord" },
  { href: "/admin/evenements", label: "Événements" },
  { href: "/admin/intervenants", label: "Intervenants" },
  { href: "/admin/pass", label: "Pass & tarifs" },
  { href: "/admin/inscriptions", label: "Inscriptions" },
  { href: "/admin/creneaux", label: "Créneaux" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen bg-forest/5">
      <aside className="hidden w-64 shrink-0 flex-col bg-forest text-white md:flex">
        <div className="px-6 py-6">
          <p className="font-display text-lg font-black">
            The<span className="text-gold">Psychol</span>
          </p>
          <p className="mt-1 text-xs text-white/60">Back-office</p>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {LIENS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-white/85 hover:bg-white/10"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/10 px-6 py-4">
          <p className="text-xs text-white/60">{admin.nom}</p>
          <p className="text-xs text-white/40">{admin.email}</p>
          <form action={deconnecterAdmin} className="mt-3">
            <button className="text-xs font-bold text-gold hover:underline">Se déconnecter</button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10">{children}</main>
    </div>
  );
}
