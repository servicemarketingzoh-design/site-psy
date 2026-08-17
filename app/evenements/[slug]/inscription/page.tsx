import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InscriptionForm } from "@/components/InscriptionForm";

export default async function InscriptionPage({
  params,
}: {
  params: { slug: string };
}) {
  const evenement = await prisma.evenement.findUnique({
    where: { slug: params.slug },
    include: { pass: { where: { actif: true }, orderBy: { ordre: "asc" } } },
  });

  if (!evenement || evenement.statut !== "PUBLIE") notFound();

  return (
    <>
      <Header />
      <main className="bg-forest/5 py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h1 className="mb-2 text-center font-display text-3xl font-black text-forest">
            Inscription — {evenement.titre}
          </h1>
          <p className="mb-10 text-center text-sm text-forest/60">
            {evenement.lieu} · {evenement.heureDebut}–{evenement.heureFin}
          </p>
          <InscriptionForm
            evenementId={evenement.id}
            evenementSlug={evenement.slug}
            passOptions={evenement.pass.map((p) => ({
              id: p.id,
              nom: p.nom,
              categorie: p.categorie,
              prix: p.prix,
              prixMax: p.prixMax,
              description: p.description,
              typePrestation: p.typePrestation,
            }))}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
