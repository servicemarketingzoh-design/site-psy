import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formaterDateLongue } from "@/lib/utils";

export const metadata = { title: "Événements" };
export const dynamic = "force-dynamic";

export default async function AdminEvenementsPage() {
  const evenements = await prisma.evenement.findMany({ orderBy: { dateDebut: "desc" } });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-black text-forest">Événements</h1>
        <Link href="/admin/evenements/nouveau" className="btn-primary !bg-forest !bg-none !text-white">
          + Nouvel événement
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-forest/5 text-left text-xs uppercase tracking-wide text-forest/50">
            <tr>
              <th className="px-4 py-3">Titre</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Mode créneaux</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {evenements.map((e) => (
              <tr key={e.id} className="border-t border-forest/5">
                <td className="px-4 py-3 font-semibold text-forest">{e.titre}</td>
                <td className="px-4 py-3 text-forest/70">{formaterDateLongue(e.dateDebut)}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-forest/10 px-2 py-1 text-xs font-bold text-forest">
                    {e.statut}
                  </span>
                </td>
                <td className="px-4 py-3 text-forest/70">{e.modeCreneaux}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/evenements/${e.id}`} className="font-semibold text-gold-dark hover:underline">
                    Modifier
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
