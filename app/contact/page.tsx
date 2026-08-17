import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="mb-8 font-display text-3xl font-black text-forest">Contact</h1>
        <div className="space-y-4 rounded-2xl bg-forest/5 p-6 text-forest">
          <p>
            <strong>WhatsApp :</strong> +225 01 02 90 23 99
          </p>
          <p>
            <strong>Telegram :</strong> +225 07 02 91 99 84
          </p>
          <p>
            <strong>Autre contact :</strong> +225 07 02 91 99 84
          </p>
          <p>
            <strong>Facebook :</strong> @ThePsychol
          </p>
          <p>
            <strong>Instagram :</strong> @ThePsychol225
          </p>
          <p>
            <strong>TikTok :</strong> @ThePsychol225
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
