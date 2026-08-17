"use client";

import { useFormState, useFormStatus } from "react-dom";
import { connecterAdmin } from "@/app/admin/actions";

function BoutonConnexion() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full !bg-forest !bg-none !text-white">
      {pending ? "Connexion..." : "Se connecter"}
    </button>
  );
}

export default function AdminLoginPage() {
  const [etat, action] = useFormState(connecterAdmin, undefined);

  return (
    <main className="bg-pattern-forest flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="mb-1 text-center font-display text-xl font-black text-forest">
          Espace admin ThePsychol
        </h1>
        <p className="mb-6 text-center text-xs text-forest/50">
          Back-office réservé à l&apos;équipe organisatrice.
        </p>
        <form action={action} className="space-y-4">
          <input
            name="email"
            type="email"
            required
            placeholder="E-mail"
            className="w-full rounded-lg border border-forest/20 px-3 py-2"
          />
          <input
            name="motDePasse"
            type="password"
            required
            placeholder="Mot de passe"
            className="w-full rounded-lg border border-forest/20 px-3 py-2"
          />
          {etat?.erreur && <p className="text-sm text-red-600">{etat.erreur}</p>}
          <BoutonConnexion />
        </form>
      </div>
    </main>
  );
}
