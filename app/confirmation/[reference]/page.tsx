import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StatutInscriptionPoll } from "@/components/StatutInscription";

export default function ConfirmationPage({
  params,
}: {
  params: { reference: string };
}) {
  return (
    <>
      <Header />
      <main className="bg-forest/5 py-16">
        <div className="mx-auto max-w-lg px-4">
          <h1 className="mb-2 text-center font-display text-2xl font-black text-forest">
            Suivi de votre inscription
          </h1>
          <p className="mb-8 text-center text-sm text-forest/60">
            Référence {params.reference}
          </p>
          <div className="rounded-2xl bg-white p-6 shadow-lg">
            <StatutInscriptionPoll reference={params.reference} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
