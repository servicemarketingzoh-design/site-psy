import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { EventHero } from "@/components/EventHero";
import { SpeakerCard } from "@/components/SpeakerCard";
import { PassCard } from "@/components/PassCard";
import { PartnerLogos } from "@/components/PartnerLogos";
import { ProgramList } from "@/components/ProgramList";

export const revalidate = 60;

async function getEvenement(slug: string) {
  return prisma.evenement.findUnique({
    where: { slug },
    include: {
      pass: { where: { actif: true }, orderBy: { ordre: "asc" } },
      intervenants: {
        include: { intervenant: true },
        orderBy: { ordre: "asc" },
      },
    },
  });
}

export default async function EvenementPage({
  params,
}: {
  params: { slug: string };
}) {
  const evenement = await getEvenement(params.slug);
  if (!evenement || evenement.statut !== "PUBLIE") notFound();

  const contacts = (evenement.contacts ?? {}) as Record<string, string>;
  const programme = (evenement.programme ?? []) as any[];

  return (
    <>
      <Header />
      <main>
        <EventHero
          titre={evenement.titre}
          accroche={evenement.accroche}
          occasion={evenement.occasion}
          dateDebut={evenement.dateDebut}
          heureDebut={evenement.heureDebut}
          heureFin={evenement.heureFin}
          lieu={evenement.lieu}
          adresse={evenement.adresse}
          ctaHref={`/evenements/${evenement.slug}/inscription`}
        />

        <section className="mx-auto max-w-4xl px-4 py-16 text-center">
          <p className="text-forest/80">{evenement.description}</p>
        </section>

        {programme.length > 0 && (
          <section className="mx-auto max-w-3xl px-4 pb-16">
            <h2 className="mb-8 text-center font-display text-2xl font-black text-forest">
              Programme de la journée
            </h2>
            <ProgramList programme={programme as any} />
          </section>
        )}

        {evenement.intervenants.length > 0 && (
          <section id="intervenants" className="bg-forest/5 py-16">
            <div className="mx-auto max-w-6xl px-4">
              <h2 className="mb-10 text-center font-display text-2xl font-black text-forest">
                Nos intervenants
              </h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
                {evenement.intervenants.map((ei) => (
                  <SpeakerCard
                    key={ei.id}
                    nom={ei.intervenant.nom}
                    fonction={ei.intervenant.fonction}
                    bio={ei.intervenant.bio}
                    photoUrl={ei.intervenant.photoUrl}
                    role={ei.roleDansEvenement}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        <section id="pass" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="mb-2 text-center font-display text-2xl font-black text-forest">
            Formules &amp; tarifs
          </h2>
          <p className="mb-10 text-center text-sm text-forest/60">
            Écoute psychologique : accompagnement informel. Consultation
            psychologique : rendez-vous avec un(e) psychologue clinicien(ne).
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {evenement.pass.map((p) => (
              <PassCard
                key={p.id}
                nom={p.nom}
                categorie={p.categorie}
                prix={p.prix}
                prixMax={p.prixMax}
                description={p.description}
              />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href={`/evenements/${evenement.slug}/inscription`}
              className="btn-primary !bg-forest !bg-none !text-white"
            >
              S&apos;inscrire à {evenement.titre}
            </Link>
          </div>
        </section>

        <section className="bg-forest-gradient py-16 text-white">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <h2 className="font-display text-xl font-black">Un événement organisé par</h2>
            <div className="mt-6">
              <PartnerLogos partenaires={evenement.logosPartenaires} />
            </div>
            {contacts.telephone_whatsapp && (
              <p className="mt-8 text-sm text-white/80">
                Une question ? WhatsApp : {contacts.telephone_whatsapp} · Telegram : {contacts.telegram}
              </p>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
