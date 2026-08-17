import { formaterDateLongue } from "@/lib/utils";

export function EventHero({
  titre,
  accroche,
  occasion,
  dateDebut,
  heureDebut,
  heureFin,
  lieu,
  adresse,
  ctaHref,
}: {
  titre: string;
  accroche?: string | null;
  occasion?: string | null;
  dateDebut: Date | string;
  heureDebut: string;
  heureFin: string;
  lieu: string;
  adresse: string;
  ctaHref: string;
}) {
  return (
    <section className="bg-pattern-forest relative overflow-hidden">
      <div className="bg-confetti relative mx-auto max-w-6xl px-4 py-20 text-center text-white">
        {accroche && (
          <p className="font-display text-sm font-bold uppercase tracking-[0.3em] text-gold">
            {accroche}
          </p>
        )}
        <h1 className="mt-4 font-display text-4xl font-black leading-tight sm:text-6xl">
          {titre}
        </h1>
        {occasion && (
          <p className="mx-auto mt-4 max-w-2xl text-sm text-white/80 sm:text-base">
            {occasion}
          </p>
        )}

        <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">
          <div className="banner-info">
            <p className="text-xs uppercase tracking-wide text-gold">Date</p>
            <p className="mt-1 font-display text-sm font-bold capitalize">
              {formaterDateLongue(dateDebut)}
            </p>
          </div>
          <div className="banner-info">
            <p className="text-xs uppercase tracking-wide text-gold">Horaires</p>
            <p className="mt-1 font-display text-sm font-bold">
              {heureDebut} – {heureFin}
            </p>
          </div>
          <div className="banner-info">
            <p className="text-xs uppercase tracking-wide text-gold">Lieu</p>
            <p className="mt-1 font-display text-sm font-bold">{lieu}</p>
            <p className="text-xs text-white/70">{adresse}</p>
          </div>
        </div>

        <a href={ctaHref} className="btn-primary mt-10">
          S&apos;inscrire maintenant
        </a>
      </div>
    </section>
  );
}
