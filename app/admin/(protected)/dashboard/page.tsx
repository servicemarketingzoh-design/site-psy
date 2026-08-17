import { prisma } from "@/lib/prisma";
import { formaterPrixFCFA } from "@/lib/utils";

export const metadata = { title: "Tableau de bord" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const evenement = await prisma.evenement.findFirst({
    orderBy: { dateDebut: "desc" },
    include: {
      pass: true,
      inscriptions: { include: { pass: true } },
      creneaux: true,
    },
  });

  if (!evenement) {
    return <p className="text-forest/60">Aucun événement enregistré pour le moment.</p>;
  }

  const inscriptions = evenement.inscriptions;
  const montantEncaisse = inscriptions
    .filter((i) => i.statut === "CONFIRME" || i.statut === "PAYE_A_VALIDER")
    .reduce((total, i) => total + i.montantTotal, 0);
  const enAttenteValidation = inscriptions.filter((i) => i.statut === "PAYE_A_VALIDER").length;

  const parPass = evenement.pass.map((p) => ({
    nom: p.nom,
    nombre: inscriptions.filter((i) => i.passId === p.id && i.statut !== "REFUSE" && i.statut !== "ANNULE").length,
  }));

  const placesTotal = evenement.creneaux.reduce((t, c) => t + c.capacite, 0);
  const placesRestantes = evenement.creneaux.reduce((t, c) => t + c.placesRestantes, 0);
  const tauxRemplissage = placesTotal > 0 ? Math.round(((placesTotal - placesRestantes) / placesTotal) * 100) : 0;

  return (
    <div>
      <h1 className="font-display text-2xl font-black text-forest">Tableau de bord</h1>
      <p className="mt-1 text-sm text-forest/60">{evenement.titre}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CarteKPI titre="Inscrits" valeur={inscriptions.length.toString()} />
        <CarteKPI titre="Montant encaissé" valeur={formaterPrixFCFA(montantEncaisse)} />
        <CarteKPI titre="Validations en attente" valeur={enAttenteValidation.toString()} accent />
        <CarteKPI titre="Taux de remplissage créneaux" valeur={`${tauxRemplissage}%`} />
      </div>

      <div className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-display text-base font-bold text-forest">Inscrits par pass</h2>
        <ul className="space-y-2">
          {parPass.map((p) => (
            <li key={p.nom} className="flex items-center justify-between text-sm">
              <span className="text-forest/70">{p.nom}</span>
              <span className="font-bold text-forest">{p.nombre}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CarteKPI({ titre, valeur, accent }: { titre: string; valeur: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 shadow-sm ${accent ? "banner-price" : "bg-white"}`}>
      <p className={`text-xs font-bold uppercase tracking-wide ${accent ? "text-forest-dark/70" : "text-forest/50"}`}>
        {titre}
      </p>
      <p className="mt-2 font-display text-2xl font-black text-forest">{valeur}</p>
    </div>
  );
}
