"use client";

import { useState } from "react";
import Link from "next/link";

export function RechercheInscription() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [recherche, setRecherche] = useState(false);
  const [trouve, setTrouve] = useState<string | null>(null);

  async function rechercher(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setTrouve(null);
    setRecherche(true);
    try {
      const res = await fetch(
        `/api/inscriptions/recherche?reference=${encodeURIComponent(reference)}&email=${encodeURIComponent(email)}`
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.erreur ?? "Aucune inscription trouvée.");
      setTrouve(json.reference);
    } catch (e: any) {
      setErreur(e.message);
    } finally {
      setRecherche(false);
    }
  }

  return (
    <form onSubmit={rechercher} className="space-y-4 rounded-2xl bg-white p-6 shadow-lg">
      <div>
        <label className="mb-1 block text-sm font-semibold text-forest">
          Référence de commande
        </label>
        <input
          required
          placeholder="AMT-2026-000123"
          className="w-full rounded-lg border border-forest/20 px-3 py-2"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-semibold text-forest">E-mail utilisé</label>
        <input
          required
          type="email"
          className="w-full rounded-lg border border-forest/20 px-3 py-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {erreur && <p className="text-sm text-red-600">{erreur}</p>}
      <button type="submit" disabled={recherche} className="btn-primary w-full !bg-forest !bg-none !text-white">
        {recherche ? "Recherche..." : "Retrouver mon inscription"}
      </button>
      {trouve && (
        <Link href={`/confirmation/${trouve}`} className="btn-primary block w-full text-center">
          Voir mon statut
        </Link>
      )}
    </form>
  );
}
