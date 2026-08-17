import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = { title: "Mentions légales" };

export default function MentionsLegalesPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-16 text-forest">
        <h1 className="mb-8 font-display text-3xl font-black">Mentions légales</h1>
        <div className="space-y-4 text-sm leading-relaxed text-forest/80">
          <p>
            Le présent site est édité par <strong>ThePsychol</strong>, en
            partenariat avec Nature Thérapeutique, le Cercle de Bienveillance
            et de Solidarité et Art Thérapie Ci, dans le cadre de
            l&apos;organisation de ses événements.
          </p>
          <p>
            Pour toute question relative à l&apos;utilisation du site ou aux
            événements proposés, contactez-nous via WhatsApp au +225 01 02 90
            23 99 ou par Telegram au +225 07 02 91 99 84.
          </p>
          <p>
            Les paiements s&apos;effectuent directement entre le participant et
            ThePsychol par mobile money (Orange Money, MTN MoMo, Moov Money)
            ou Wave, puis sont vérifiés manuellement par notre équipe avant
            confirmation de l&apos;inscription. ThePsychol ne collecte ni ne
            stocke aucune donnée bancaire.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
