import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = { title: "Conditions générales de vente" };

export default function CGVPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-16 text-forest">
        <h1 className="mb-8 font-display text-3xl font-black">
          Conditions générales de vente
        </h1>
        <div className="space-y-4 text-sm leading-relaxed text-forest/80">
          <h2 className="font-display text-lg font-bold text-forest">1. Inscription et paiement</h2>
          <p>
            Toute inscription à un événement ThePsychol n&apos;est confirmée
            qu&apos;après réception et validation du paiement correspondant à
            la formule (pass) choisie. Le paiement s&apos;effectue par mobile
            money (Orange Money, MTN MoMo, Moov Money) ou Wave, directement
            vers le numéro communiqué lors de l&apos;inscription ; il est
            ensuite vérifié manuellement par notre équipe.
          </p>
          <h2 className="font-display text-lg font-bold text-forest">2. Créneaux d&apos;écoute et de consultation</h2>
          <p>
            Selon la formule choisie, l&apos;inscription donne accès à une
            écoute psychologique informelle ou à une consultation avec un(e)
            psychologue clinicien(ne). L&apos;attribution du créneau est
            confirmée par e-mail après validation du dossier.
          </p>
          <h2 className="font-display text-lg font-bold text-forest">3. Annulation et remboursement</h2>
          <p>
            Toute demande d&apos;annulation ou de remboursement doit être
            adressée par WhatsApp au +225 01 02 90 23 99. Les demandes sont
            étudiées au cas par cas.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
