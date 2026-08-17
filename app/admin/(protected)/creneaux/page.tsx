import { prisma } from "@/lib/prisma";
import { creerCreneau, supprimerCreneau } from "@/app/admin/actions";
import { formaterHeure, LIBELLES_TYPE_PRESTATION } from "@/lib/utils";

export const metadata = { title: "Créneaux" };
export const dynamic = "force-dynamic";

export default async function AdminCreneauxPage({
  searchParams,
}: {
  searchParams: { evenementId?: string };
}) {
  const evenements = await prisma.evenement.findMany({
    orderBy: { dateDebut: "desc" },
    include: { intervenants: { include: { intervenant: true } } },
  });

  const evenementCourant = evenements.find((e) => e.id === searchParams.evenementId) ?? evenements[0];

  const creneaux = evenementCourant
    ? await prisma.creneau.findMany({
        where: { evenementId: evenementCourant.id },
        include: { intervenant: true, inscriptions: true },
        orderBy: { heureDebut: "asc" },
      })
    : [];

  return (
    <div>
      <h1 className="font-display text-2xl font-black text-forest">Créneaux</h1>

      <form method="get" className="mt-4 flex gap-2">
        <select
          name="evenementId"
          defaultValue={evenementCourant?.id}
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
        >
          {evenements.map((e) => (
            <option key={e.id} value={e.id}>
              {e.titre}
            </option>
          ))}
        </select>
        <button className="rounded-lg border border-forest/20 px-4 py-2 text-sm font-semibold text-forest">
          Filtrer
        </button>
      </form>

      {evenementCourant?.modeCreneaux === "MANUEL" && (
        <p className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-700">
          Mode manuel actif pour cet événement : les créneaux créés ici sont
          proposés à l&apos;admin lors de la validation d&apos;une inscription
          (page Inscriptions).
        </p>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-forest/5 text-left text-xs uppercase tracking-wide text-forest/50">
            <tr>
              <th className="px-4 py-3">Horaire</th>
              <th className="px-4 py-3">Prestation</th>
              <th className="px-4 py-3">Intervenant</th>
              <th className="px-4 py-3">Places</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {creneaux.map((c) => (
              <tr key={c.id} className="border-t border-forest/5">
                <td className="px-4 py-3 font-semibold text-forest">
                  {formaterHeure(c.heureDebut)} – {formaterHeure(c.heureFin)}
                </td>
                <td className="px-4 py-3 text-forest/70">{LIBELLES_TYPE_PRESTATION[c.typePrestation]}</td>
                <td className="px-4 py-3 text-forest/70">{c.intervenant?.nom ?? "—"}</td>
                <td className="px-4 py-3 text-forest/70">
                  {c.placesRestantes} / {c.capacite}
                </td>
                <td className="px-4 py-3 text-right">
                  <form action={supprimerCreneau}>
                    <input type="hidden" name="id" value={c.id} />
                    <button className="text-xs font-semibold text-red-600 hover:underline">Supprimer</button>
                  </form>
                </td>
              </tr>
            ))}
            {creneaux.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-forest/40">
                  Aucun créneau pour cet événement.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {evenementCourant && (
        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-display text-base font-bold text-forest">Créer un créneau</h2>
          <form action={creerCreneau} className="grid gap-3 sm:grid-cols-5">
            <input type="hidden" name="evenementId" value={evenementCourant.id} />
            <input type="datetime-local" name="heureDebut" required className="rounded-lg border border-forest/20 px-3 py-2 text-sm" />
            <input type="datetime-local" name="heureFin" required className="rounded-lg border border-forest/20 px-3 py-2 text-sm" />
            <select name="typePrestation" required className="rounded-lg border border-forest/20 px-3 py-2 text-sm">
              <option value="ECOUTE">Écoute</option>
              <option value="CONSULTATION">Consultation</option>
            </select>
            <select name="intervenantId" className="rounded-lg border border-forest/20 px-3 py-2 text-sm">
              <option value="">Intervenant (optionnel)</option>
              {evenementCourant.intervenants.map((ei) => (
                <option key={ei.intervenant.id} value={ei.intervenant.id}>
                  {ei.intervenant.nom}
                </option>
              ))}
            </select>
            <input
              type="number"
              name="capacite"
              min={1}
              defaultValue={evenementCourant.intervenantsSimultanes}
              className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
            />
            <button className="btn-primary !bg-forest !bg-none !text-white !py-2 !text-xs sm:col-span-5">
              Créer le créneau
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
