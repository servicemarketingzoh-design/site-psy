import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RechercheInscription } from "@/components/RechercheInscription";

export const metadata = { title: "Mon inscription" };

export default function MonInscriptionPage() {
  return (
    <>
      <Header />
      <main className="bg-forest/5 py-16">
        <div className="mx-auto max-w-lg px-4">
          <h1 className="mb-2 text-center font-display text-2xl font-black text-forest">
            Retrouver mon inscription
          </h1>
          <p className="mb-8 text-center text-sm text-forest/60">
            Renseignez votre référence de commande et l&apos;e-mail utilisé lors de l&apos;inscription.
          </p>
          <RechercheInscription />
        </div>
      </main>
      <Footer />
    </>
  );
}
