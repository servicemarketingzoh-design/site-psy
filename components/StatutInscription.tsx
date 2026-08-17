"use client";

import { useEffect, useState } from "react";
import { LIBELLES_STATUT_INSCRIPTION } from "@/lib/utils";

interface EtatInscription {
  statut: string;
  reference: string;
  evenementTitre: string;
  passNom: string;
  montantTotal: number;
  creneau?: { heureDebut: string; heureFin: string } | null;
  motifRefus?: string | null;
}

const COULEURS: Record<string, string> = {
  EN_ATTENTE_PAIEMENT: "bg-yellow-50 text-yellow-700",
  PAYE_A_VALIDER: "bg-blue-50 text-blue-700",
  CONFIRME: "bg-green-50 text-green-700",
  REFUSE: "bg-red-50 text-red-700",
  ANNULE: "bg-gray-100 text-gray-600",
};

export function StatutInscriptionPoll({ reference }: { reference: string }) {
  const [etat, setEtat] = useState<EtatInscription | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let actif = true;
    async function verifier() {
      try {
        const res = await fetch(`/api/inscriptions/${reference}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.erreur ?? "Inscription introuvable.");
        if (actif) setEtat(json);
      } catch (e: any) {
        if (actif) setErreur(e.message);
      }
    }
    verifier();
    const intervalle = setInterval(verifier, 5000);
    return () => {
      actif = false;
      clearInterval(intervalle);
    };
  }, [reference]);

  if (erreur) return <p className="text-red-600">{erreur}</p>;
  if (!etat) return <p className="text-forest/60">Chargement du statut...</p>;

  return (
    <div className="space-y-4">
      <span
        className={`inline-block rounded-full px-4 py-1.5 text-sm font-bold ${COULEURS[etat.statut] ?? ""}`}
      >
        {LIBELLES_STATUT_INSCRIPTION[etat.statut] ?? etat.statut}
      </span>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-forest/60">Événement</dt>
          <dd className="font-semibold">{etat.evenementTitre}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-forest/60">Formule</dt>
          <dd className="font-semibold">{etat.passNom}</dd>
        </div>
        {etat.creneau && (
          <div className="flex justify-between">
            <dt className="text-forest/60">Créneau attribué</dt>
            <dd className="font-semibold">
              {etat.creneau.heureDebut} – {etat.creneau.heureFin}
            </dd>
          </div>
        )}
        {etat.motifRefus && (
          <div className="flex justify-between">
            <dt className="text-forest/60">Motif</dt>
            <dd className="font-semibold text-red-700">{etat.motifRefus}</dd>
          </div>
        )}
      </dl>
      {etat.statut === "EN_ATTENTE_PAIEMENT" && (
        <p className="text-xs text-forest/50">
          En attente de confirmation de paiement — cette page se met à jour automatiquement.
        </p>
      )}
    </div>
  );
}
