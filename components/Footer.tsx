const PARTENAIRES = [
  "ThePsychol",
  "Nature Thérapeutique",
  "Cercle de Bienveillance et de Solidarité",
  "Art Thérapie Ci",
];

export function Footer() {
  return (
    <footer className="bg-forest-dark text-white/80">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="font-display text-lg font-black text-white">
              The<span className="text-gold">Psychol</span>
            </p>
            <p className="mt-3 max-w-xs text-sm">
              Plateforme événementielle ThePsychol — santé mentale, écoute et
              bien-être, en partenariat avec Nature Thérapeutique.
            </p>
          </div>
          <div>
            <p className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-gold">
              Contact
            </p>
            <ul className="space-y-1.5 text-sm">
              <li>WhatsApp : +225 01 02 90 23 99</li>
              <li>Telegram : +225 07 02 91 99 84</li>
              <li>Facebook : @ThePsychol</li>
              <li>Instagram : @ThePsychol225</li>
              <li>TikTok : @ThePsychol225</li>
            </ul>
          </div>
          <div>
            <p className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-gold">
              Partenaires
            </p>
            <ul className="space-y-1.5 text-sm">
              {PARTENAIRES.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ThePsychol. Tous droits réservés.</p>
          <div className="flex gap-4">
            <a href="/mentions-legales" className="hover:text-gold">Mentions légales</a>
            <a href="/cgv" className="hover:text-gold">CGV</a>
            <a href="/contact" className="hover:text-gold">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
