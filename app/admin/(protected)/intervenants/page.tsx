import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { lierIntervenantEvenement, delierIntervenantEvenement } from "@/app/admin/actions";

export const metadata = { title: "Intervenants" };
export const dynamic = "force-dynamic";

export default async function AdminIntervenantsPage() {
  const [intervenants, evenements, liaisons] = await Promise.all([
    prisma.intervenant.findMany({ orderBy: { nom: "asc" } }),
    prisma.evenement.findMany({ orderBy: { dateDebut: "desc" } }),
    prisma.evenementIntervenant.findMany({
      include: { intervenant: true, evenement: true },
      orderBy: { ordre: "asc" },
    }),
  ]);

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-black text-forest">Intervenants</h1>
        <Link href="/admin/intervenants/nouveau" className="btn-primary !bg-forest !bg-none !text-white">
          + Nouvel intervenant
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-forest/5 text-left text-xs uppercase tracking-wide text-forest/50">
            <tr>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Fonction</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {intervenants.map((i) => (
              <tr key={i.id} className="border-t border-forest/5">
                <td className="px-4 py-3 font-semibold text-forest">{i.nom}</td>
                <td className="px-4 py-3 text-forest/70">{i.fonction}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/intervenants/${i.id}`} className="font-semibold text-gold-dark hover:underline">
                    Modifier
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-display text-base font-bold text-forest">
          Rôles par événement
        </h2>
        <ul className="mb-6 space-y-2">
          {liaisons.map((l) => (
            <li key={l.id} className="flex items-center justify-between text-sm">
              <span>
                <strong>{l.intervenant.nom}</strong> — {l.roleDansEvenement}{" "}
                <span className="text-forest/50">({l.evenement.titre})</span>
              </span>
              <form action={delierIntervenantEvenement}>
                <input type="hidden" name="id" value={l.id} />
                <button className="text-xs font-semibold text-red-600 hover:underline">Retirer</button>
              </form>
            </li>
          ))}
        </ul>

        <form action={lierIntervenantEvenement} className="grid gap-3 sm:grid-cols-4">
          <select name="evenementId" required className="rounded-lg border border-forest/20 px-3 py-2 text-sm">
            {evenements.map((e) => (
              <option key={e.id} value={e.id}>
                {e.titre}
              </option>
            ))}
          </select>
          <select name="intervenantId" required className="rounded-lg border border-forest/20 px-3 py-2 text-sm">
            {intervenants.map((i) => (
              <option key={i.id} value={i.id}>
                {i.nom}
              </option>
            ))}
          </select>
          <input
            name="roleDansEvenement"
            required
            placeholder="Rôle dans l'événement"
            className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          />
          <button className="btn-primary !bg-forest !bg-none !text-white !py-2 !text-xs">Ajouter</button>
        </form>
      </div>
    </div>
  );
}
