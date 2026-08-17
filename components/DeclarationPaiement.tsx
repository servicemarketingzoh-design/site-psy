"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formaterPrixFCFA } from "@/lib/utils";

const MOYENS_PAIEMENT = [
  { valeur: "orange_money", label: "Orange Money" },
  { valeur: "mtn_momo", label: "MTN MoMo" },
  { valeur: "moov_money", label: "Moov Money" },
  { valeur: "wave", label: "Wave" },
  { valeur: "autre", label: "Autre" },
] as const;

export function DeclarationPaiement({
  reference,
  montant,
  numeroPaiement,
}: {
  reference: string;
  montant: number;
  numeroPaiement: string;
}) {
  const router = useRouter();
  const [moyenPaiement, setMoyenPaiement] = useState<string>("orange_money");
  const [referenceTransaction, setReferenceTransaction] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function declarer() {
    setEnCours(true);
    setErreur(null);
    try {
      const res = await fetch("/api/paiement/declarer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, moyenPaiement, referenceTransaction }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.erreur ?? "Échec de l'envoi de la déclaration.");
      router.push(`/confirmation/${reference}`);
    } catch (e: any) {
      setErreur(e.message ?? "Une erreur est survenue.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-forest/5 p-4 text-sm text-forest">
        <p className="font-display font-bold">Comment payer ?</p>
        <ol className="mt-2 list-decimal space-y-1.5 pl-4">
          <li>
            Envoyez <strong>{formaterPrixFCFA(montant)}</strong> via Orange Money, MTN MoMo,
            Moov Money ou Wave au numéro <strong>{numeroPaiement}</strong>.
          </li>
          <li>
            Indiquez votre référence de commande <strong>{reference}</strong> en motif si possible.
          </li>
          <li>Renseignez ci-dessous le moyen utilisé, puis signalez votre paiement.</li>
          <li>
            Notre équipe vérifie et valide votre inscription sous 24 à 48h — vous pouvez aussi
            envoyer votre capture d&apos;écran par WhatsApp au même numéro pour accélérer la vérification.
          </li>
        </ol>
      </div>

      {erreur && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      <div>
        <label className="mb-1 block text-sm font-semibold text-forest">Moyen de paiement utilisé</label>
        <select
          value={moyenPaiement}
          onChange={(e) => setMoyenPaiement(e.target.value)}
          className="w-full rounded-lg border border-forest/20 px-3 py-2"
        >
          {MOYENS_PAIEMENT.map((m) => (
            <option key={m.valeur} value={m.valeur}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-forest">
          Référence de la transaction (optionnel)
        </label>
        <input
          value={referenceTransaction}
          onChange={(e) => setReferenceTransaction(e.target.value)}
          placeholder="Ex. code de transaction reçu par SMS"
          className="w-full rounded-lg border border-forest/20 px-3 py-2"
        />
      </div>

      <button type="button" onClick={declarer} disabled={enCours} className="btn-primary w-full">
        {enCours ? "Envoi..." : "J'ai effectué le paiement"}
      </button>
      <p className="text-center text-xs text-forest/50">
        Votre place n&apos;est confirmée qu&apos;après vérification du paiement par notre équipe.
      </p>
    </div>
  );
}
