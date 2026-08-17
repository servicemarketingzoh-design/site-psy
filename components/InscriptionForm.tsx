"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PassCard } from "@/components/PassCard";
import {
  formaterPrixFCFA,
  telephoneIvoirienValide,
  LIBELLES_TYPE_PRESTATION,
} from "@/lib/utils";

export interface PassOption {
  id: string;
  nom: string;
  categorie: "SOLO" | "DUO" | "SOUTIEN";
  prix: number;
  prixMax: number | null;
  description: string;
  typePrestation: "ECOUTE" | "CONSULTATION" | "AUCUNE";
}

interface Participant {
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
}

const PARTICIPANT_VIDE: Participant = {
  nom: "",
  prenom: "",
  telephone: "",
  email: "",
};

export function InscriptionForm({
  evenementId,
  evenementSlug,
  passOptions,
}: {
  evenementId: string;
  evenementSlug: string;
  passOptions: PassOption[];
}) {
  const router = useRouter();
  const [etape, setEtape] = useState(1);
  const [passId, setPassId] = useState<string | null>(null);
  const [palierSoutien, setPalierSoutien] = useState<number | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([
    { ...PARTICIPANT_VIDE },
  ]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  const passSelectionne = useMemo(
    () => passOptions.find((p) => p.id === passId) ?? null,
    [passId, passOptions]
  );

  const nbParticipants = passSelectionne?.categorie === "DUO" ? 2 : 1;

  const montantTotal = passSelectionne
    ? passSelectionne.prixMax
      ? palierSoutien ?? passSelectionne.prix
      : passSelectionne.prix
    : 0;

  function choisirPass(id: string) {
    setPassId(id);
    const pass = passOptions.find((p) => p.id === id);
    const n = pass?.categorie === "DUO" ? 2 : 1;
    setParticipants(Array.from({ length: n }, () => ({ ...PARTICIPANT_VIDE })));
    if (pass?.prixMax) setPalierSoutien(pass.prix);
  }

  function majParticipant(index: number, champ: keyof Participant, valeur: string) {
    setParticipants((prev) => {
      const copie = [...prev];
      copie[index] = { ...copie[index], [champ]: valeur };
      return copie;
    });
  }

  function validerEtape1() {
    if (!passSelectionne) return "Merci de sélectionner une formule.";
    return null;
  }

  function validerEtape2() {
    for (const p of participants) {
      if (!p.nom || !p.prenom) return "Merci de renseigner le nom et le prénom de chaque participant.";
      if (!telephoneIvoirienValide(p.telephone))
        return "Merci de renseigner un numéro de téléphone ivoirien valide (+225).";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))
        return "Merci de renseigner une adresse e-mail valide.";
    }
    return null;
  }

  function suivant() {
    setErreur(null);
    const err = etape === 1 ? validerEtape1() : etape === 2 ? validerEtape2() : null;
    if (err) return setErreur(err);
    setEtape((e) => Math.min(e + 1, 4));
  }

  function precedent() {
    setErreur(null);
    setEtape((e) => Math.max(e - 1, 1));
  }

  async function soumettre() {
    if (!passSelectionne) return;
    setEnvoiEnCours(true);
    setErreur(null);
    try {
      const res = await fetch("/api/inscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          evenementId,
          passId: passSelectionne.id,
          participants,
          montantTotal,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.erreur ?? "Une erreur est survenue.");
      router.push(`/evenements/${evenementSlug}/paiement?reference=${json.reference}`);
    } catch (e: any) {
      setErreur(e.message ?? "Une erreur est survenue.");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <ol className="mb-10 flex items-center justify-between text-xs font-bold uppercase tracking-wide">
        {["Formule", "Participants", "Prestation", "Récapitulatif"].map((label, i) => (
          <li
            key={label}
            className={`flex-1 border-b-4 pb-2 text-center ${
              etape === i + 1
                ? "border-gold text-forest"
                : etape > i + 1
                ? "border-forest-light text-forest-light"
                : "border-forest/10 text-forest/30"
            }`}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {erreur && (
        <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur}
        </div>
      )}

      {etape === 1 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {passOptions.map((p) => (
            <PassCard
              key={p.id}
              nom={p.nom}
              categorie={p.categorie}
              prix={p.prix}
              prixMax={p.prixMax}
              description={p.description}
              selectionne={p.id === passId}
              onSelect={() => choisirPass(p.id)}
            />
          ))}
        </div>
      )}

      {etape === 1 && passSelectionne?.prixMax && (
        <div className="mt-6 flex gap-3">
          {[passSelectionne.prix, passSelectionne.prixMax].map((montant) => (
            <button
              key={montant}
              type="button"
              onClick={() => setPalierSoutien(montant)}
              className={`rounded-full border-2 px-4 py-2 text-sm font-bold ${
                palierSoutien === montant
                  ? "border-forest bg-forest text-white"
                  : "border-forest/20 text-forest"
              }`}
            >
              {formaterPrixFCFA(montant)}
            </button>
          ))}
        </div>
      )}

      {etape === 2 && (
        <div className="space-y-8">
          {participants.map((p, i) => (
            <fieldset key={i} className="rounded-2xl border border-forest/10 p-5">
              <legend className="px-2 font-display text-sm font-bold text-forest">
                Participant {nbParticipants > 1 ? i + 1 : ""}
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  placeholder="Prénom"
                  className="rounded-lg border border-forest/20 px-3 py-2"
                  value={p.prenom}
                  onChange={(e) => majParticipant(i, "prenom", e.target.value)}
                />
                <input
                  placeholder="Nom"
                  className="rounded-lg border border-forest/20 px-3 py-2"
                  value={p.nom}
                  onChange={(e) => majParticipant(i, "nom", e.target.value)}
                />
                <input
                  placeholder="Téléphone (+225 ...)"
                  className="rounded-lg border border-forest/20 px-3 py-2"
                  value={p.telephone}
                  onChange={(e) => majParticipant(i, "telephone", e.target.value)}
                />
                <input
                  placeholder="E-mail"
                  type="email"
                  className="rounded-lg border border-forest/20 px-3 py-2"
                  value={p.email}
                  onChange={(e) => majParticipant(i, "email", e.target.value)}
                />
              </div>
            </fieldset>
          ))}
        </div>
      )}

      {etape === 3 && passSelectionne && (
        <div className="rounded-2xl border border-forest/10 p-6">
          {passSelectionne.typePrestation === "AUCUNE" ? (
            <p className="text-forest/80">
              Votre pass ne comprend pas d&apos;écoute ni de consultation
              individuelle — c&apos;est un don de soutien libre à
              l&apos;association.
            </p>
          ) : (
            <>
              <p className="text-forest/80">
                Votre formule <strong>{passSelectionne.nom}</strong> inclut :
              </p>
              <p className="mt-2 font-display text-lg font-black text-forest">
                {LIBELLES_TYPE_PRESTATION[passSelectionne.typePrestation]}
              </p>
              <p className="mt-2 text-sm text-forest/60">
                {passSelectionne.typePrestation === "ECOUTE"
                  ? "Un temps d'écoute informel avec la Team ThePsychol."
                  : "Un rendez-vous avec un(e) psychologue clinicien(ne)."}
              </p>
            </>
          )}
        </div>
      )}

      {etape === 4 && passSelectionne && (
        <div className="rounded-2xl border border-forest/10 p-6">
          <h3 className="font-display text-lg font-black text-forest">Récapitulatif</h3>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-forest/60">Formule</dt>
              <dd className="font-semibold">{passSelectionne.nom}</dd>
            </div>
            {participants.map((p, i) => (
              <div key={i} className="flex justify-between">
                <dt className="text-forest/60">Participant {nbParticipants > 1 ? i + 1 : ""}</dt>
                <dd className="font-semibold">
                  {p.prenom} {p.nom} — {p.telephone}
                </dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-forest/10 pt-2 text-base">
              <dt className="font-bold text-forest">Total</dt>
              <dd className="font-display font-black text-forest">
                {formaterPrixFCFA(montantTotal)}
              </dd>
            </div>
          </dl>
        </div>
      )}

      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={precedent}
          disabled={etape === 1}
          className="rounded-full border-2 border-forest/20 px-6 py-3 text-sm font-bold text-forest disabled:opacity-30"
        >
          Précédent
        </button>
        {etape < 4 ? (
          <button type="button" onClick={suivant} className="btn-primary !bg-forest !bg-none !text-white">
            Suivant
          </button>
        ) : (
          <button
            type="button"
            onClick={soumettre}
            disabled={envoiEnCours}
            className="btn-primary"
          >
            {envoiEnCours ? "Envoi..." : "Confirmer et payer"}
          </button>
        )}
      </div>
    </div>
  );
}
