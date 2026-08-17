"use client";

import { useState } from "react";

export function PaiementBouton({ reference }: { reference: string }) {
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function payer() {
    setEnCours(true);
    setErreur(null);
    try {
      const res = await fetch("/api/paiement/initier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.erreur ?? "Échec de l'initialisation du paiement.");
      window.location.href = json.paymentUrl;
    } catch (e: any) {
      setErreur(e.message ?? "Une erreur est survenue.");
      setEnCours(false);
    }
  }

  return (
    <div>
      {erreur && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}
      <button type="button" onClick={payer} disabled={enCours} className="btn-primary w-full">
        {enCours ? "Redirection en cours..." : "Payer avec CinetPay"}
      </button>
      <p className="mt-3 text-center text-xs text-forest/50">
        Orange Money · MTN MoMo · Moov Money · Carte bancaire
      </p>
    </div>
  );
}
