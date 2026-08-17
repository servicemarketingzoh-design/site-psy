import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DeclarationPaiement } from "@/components/DeclarationPaiement";
import { formaterPrixFCFA } from "@/lib/utils";

export default async function PaiementPage({
  searchParams,
}: {
  searchParams: { reference?: string };
}) {
  if (!searchParams.reference) notFound();

  const inscription = await prisma.inscription.findUnique({
    where: { reference: searchParams.reference },
    include: { pass: true, evenement: true },
  });

  if (!inscription) notFound();

  const participants = inscription.participants as {
    nom: string;
    prenom: string;
  }[];

  return (
    <>
      <Header />
      <main className="bg-forest/5 py-16">
        <div className="mx-auto max-w-lg px-4">
          <h1 className="mb-8 text-center font-display text-2xl font-black text-forest">
            Récapitulatif de votre commande
          </h1>
          <div className="rounded-2xl bg-white p-6 shadow-lg">
            <p className="text-xs uppercase tracking-wide text-forest/50">Référence</p>
            <p className="font-display text-lg font-black text-forest">{inscription.reference}</p>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-forest/60">Événement</dt>
                <dd className="font-semibold">{inscription.evenement.titre}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-forest/60">Formule</dt>
                <dd className="font-semibold">{inscription.pass.nom}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-forest/60">Participant(s)</dt>
                <dd className="font-semibold">
                  {participants.map((p) => `${p.prenom} ${p.nom}`).join(", ")}
                </dd>
              </div>
              <div className="flex justify-between border-t border-forest/10 pt-3 text-base">
                <dt className="font-bold text-forest">Montant à payer</dt>
                <dd className="font-display font-black text-forest">
                  {formaterPrixFCFA(inscription.montantTotal)}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              {inscription.statut === "EN_ATTENTE_PAIEMENT" ? (
                <DeclarationPaiement
                  reference={inscription.reference}
                  montant={inscription.montantTotal}
                  numeroPaiement={
                    (inscription.evenement.contacts as Record<string, string> | null)
                      ?.telephone_whatsapp ?? "+225 01 02 90 23 99"
                  }
                />
              ) : (
                <a
                  href={`/confirmation/${inscription.reference}`}
                  className="btn-primary block w-full"
                >
                  Voir le statut de mon inscription
                </a>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
