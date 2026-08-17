import { prisma } from "@/lib/prisma";
import { validerInscription, refuserInscription } from "@/app/admin/actions";
import { formaterPrixFCFA, LIBELLES_STATUT_INSCRIPTION } from "@/lib/utils";

export const metadata = { title: "Inscriptions" };
export const dynamic = "force-dynamic";

const STATUTS = ["EN_ATTENTE_PAIEMENT", "PAYE_A_VALIDER", "CONFIRME", "REFUSE", "ANNULE"];

export default async function AdminInscriptionsPage({
  searchParams,
}: {
  searchParams: { statut?: string; passId?: string; evenementId?: string };
}) {
  const evenements = await prisma.evenement.findMany({
    orderBy: { dateDebut: "desc" },
    include: { pass: true },
  });
  const evenementCourant = evenements.find((e) => e.id === searchParams.evenementId) ?? evenements[0];

  const inscriptions = evenementCourant
    ? await prisma.inscription.findMany({
        where: {
          evenementId: evenementCourant.id,
          statut: searchParams.statut ? (searchParams.statut as any) : undefined,
          passId: searchParams.passId || undefined,
        },
        include: { pass: true, creneau: true },
        orderBy: { createdAt: "desc" },
      })
    : [];

  const creneauxDisponibles = evenementCourant
    ? await prisma.creneau.findMany({
        where: { evenementId: evenementCourant.id, placesRestantes: { gt: 0 } },
        orderBy: { heureDebut: "asc" },
      })
    : [];

  const paramsExport = new URLSearchParams();
  if (evenementCourant) paramsExport.set("evenementId", evenementCourant.id);
  if (searchParams.statut) paramsExport.set("statut", searchParams.statut);
  if (searchParams.passId) paramsExport.set("passId", searchParams.passId);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-black text-forest">Inscriptions</h1>
        <a
          href={`/api/admin/inscriptions/export?${paramsExport.toString()}`}
          className="rounded-full border-2 border-forest px-4 py-2 text-xs font-bold uppercase text-forest hover:bg-forest hover:text-white"
        >
          Exporter en CSV
        </a>
      </div>

      <form method="get" className="mt-6 flex flex-wrap gap-3">
        <select name="evenementId" defaultValue={evenementCourant?.id} className="rounded-lg border border-forest/20 px-3 py-2 text-sm">
          {evenements.map((e) => (
            <option key={e.id} value={e.id}>
              {e.titre}
            </option>
          ))}
        </select>
        <select name="statut" defaultValue={searchParams.statut ?? ""} className="rounded-lg border border-forest/20 px-3 py-2 text-sm">
          <option value="">Tous les statuts</option>
          {STATUTS.map((s) => (
            <option key={s} value={s}>
              {LIBELLES_STATUT_INSCRIPTION[s]}
            </option>
          ))}
        </select>
        <select name="passId" defaultValue={searchParams.passId ?? ""} className="rounded-lg border border-forest/20 px-3 py-2 text-sm">
          <option value="">Tous les pass</option>
          {evenementCourant?.pass.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nom}
            </option>
          ))}
        </select>
        <button className="rounded-lg border border-forest/20 px-4 py-2 text-sm font-semibold text-forest">
          Filtrer
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {inscriptions.map((i) => {
          const participants = i.participants as { nom: string; prenom: string; telephone: string; email: string }[];
          const creneauxCompatibles = creneauxDisponibles.filter((c) => c.typePrestation === i.qualification);

          return (
            <div key={i.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold text-forest">{i.reference}</p>
                  <p className="text-xs text-forest/50">
                    {i.pass.nom} · {formaterPrixFCFA(i.montantTotal)}
                  </p>
                </div>
                <span className="rounded-full bg-forest/10 px-3 py-1 text-xs font-bold text-forest">
                  {LIBELLES_STATUT_INSCRIPTION[i.statut]}
                </span>
              </div>

              <ul className="mt-3 space-y-1 text-sm text-forest/70">
                {participants.map((p, idx) => (
                  <li key={idx}>
                    {p.prenom} {p.nom} — {p.telephone} — {p.email}
                  </li>
                ))}
              </ul>

              {i.creneau && (
                <p className="mt-2 text-xs font-semibold text-forest">
                  Créneau attribué : {new Date(i.creneau.heureDebut).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </p>
              )}

              {i.statut === "PAYE_A_VALIDER" && (
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-forest/10 pt-4">
                  <form action={validerInscription} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={i.id} />
                    {i.qualification && i.qualification !== "AUCUNE" && creneauxCompatibles.length > 0 && (
                      <select name="creneauId" className="rounded-lg border border-forest/20 px-3 py-1.5 text-xs">
                        <option value="">Sans créneau (à attribuer plus tard)</option>
                        {creneauxCompatibles.map((c) => (
                          <option key={c.id} value={c.id}>
                            {new Date(c.heureDebut).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} –{" "}
                            {new Date(c.heureFin).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} ({c.placesRestantes} places)
                          </option>
                        ))}
                      </select>
                    )}
                    <button className="rounded-full bg-green-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-green-700">
                      Valider
                    </button>
                  </form>
                  <form action={refuserInscription} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={i.id} />
                    <input
                      name="motif"
                      required
                      placeholder="Motif du refus"
                      className="rounded-lg border border-forest/20 px-3 py-1.5 text-xs"
                    />
                    <button className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-700">
                      Refuser
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        })}

        {inscriptions.length === 0 && (
          <p className="rounded-2xl bg-white p-6 text-center text-sm text-forest/40 shadow-sm">
            Aucune inscription pour ces filtres.
          </p>
        )}
      </div>
    </div>
  );
}
