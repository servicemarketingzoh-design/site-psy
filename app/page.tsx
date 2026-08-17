import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PartnerLogos } from "@/components/PartnerLogos";
import { formaterDateLongue, formaterPrixFCFA } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccueilPage() {
  const evenement = await prisma.evenement.findFirst({
    where: { statut: "PUBLIE" },
    orderBy: { dateDebut: "asc" },
    include: { pass: { orderBy: { ordre: "asc" }, where: { actif: true } } },
  });

  return (
    <>
      <Header />
      <main>
        <section className="bg-pattern-forest relative">
          <div className="bg-confetti relative mx-auto max-w-6xl px-4 py-24 text-center text-white">
            <p className="font-display text-sm font-bold uppercase tracking-[0.3em] text-gold">
              ThePsychol
            </p>
            <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-black leading-tight sm:text-5xl">
              Des espaces d&apos;écoute, de soin et de rencontre pour la santé
              mentale
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-white/80">
              ThePsychol organise des événements réunissant psychologues,
              art-thérapeutes et grand public autour du bien-être mental — en
              partenariat avec Nature Thérapeutique.
            </p>
            {evenement && (
              <Link
                href={`/evenements/${evenement.slug}`}
                className="btn-primary mt-8"
              >
                Découvrir {evenement.titre}
              </Link>
            )}
          </div>
        </section>

        {evenement && (
          <section className="mx-auto max-w-6xl px-4 py-16">
            <div className="overflow-hidden rounded-3xl border border-forest/10 shadow-lg">
              <div className="bg-forest-gradient px-8 py-6 text-white">
                <p className="text-xs font-bold uppercase tracking-wide text-gold">
                  Prochain événement
                </p>
                <h2 className="mt-1 font-display text-2xl font-black">
                  {evenement.titre}
                </h2>
                <p className="mt-1 text-sm text-white/80">
                  {formaterDateLongue(evenement.dateDebut)} · {evenement.heureDebut}–{evenement.heureFin} ·{" "}
                  {evenement.lieu}
                </p>
              </div>
              <div className="grid gap-6 bg-white p-8 sm:grid-cols-2">
                <div>
                  <p className="text-forest/80">{evenement.description}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href={`/evenements/${evenement.slug}`} className="btn-secondary !border-forest !text-forest hover:!bg-forest hover:!text-white">
                      Voir le programme
                    </Link>
                    <Link
                      href={`/evenements/${evenement.slug}/inscription`}
                      className="btn-primary"
                    >
                      S&apos;inscrire
                    </Link>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {evenement.pass.slice(0, 4).map((p) => (
                    <div key={p.id} className="banner-price !py-3 !px-4">
                      <p className="font-display text-xs font-bold">{p.nom}</p>
                      <p className="font-display text-sm font-black">
                        {formaterPrixFCFA(p.prix)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="mx-auto max-w-6xl px-4 pb-20">
          <p className="mb-6 text-center text-xs font-bold uppercase tracking-wide text-forest/60">
            En partenariat avec
          </p>
          <PartnerLogos
            partenaires={[
              "ThePsychol",
              "Nature Thérapeutique",
              "Cercle de Bienveillance et de Solidarité",
              "Art Thérapie Ci",
            ]}
          />
        </section>
      </main>
      <Footer />
    </>
  );
}
