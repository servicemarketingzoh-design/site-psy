interface EtapeProgramme {
  ordre: number;
  titre: string;
  anime_par?: string;
  intervenants?: { nom: string; role: string }[];
}

export function ProgramList({ programme }: { programme: EtapeProgramme[] }) {
  return (
    <ol className="relative space-y-6 border-l-2 border-gold/40 pl-6">
      {programme
        .sort((a, b) => a.ordre - b.ordre)
        .map((etape) => (
          <li key={etape.ordre} className="relative">
            <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-gold-gradient font-display text-xs font-black text-forest-dark">
              {etape.ordre}
            </span>
            <p className="font-display text-base font-bold text-forest">{etape.titre}</p>
            {etape.anime_par && (
              <p className="text-sm text-forest/70">Animé par {etape.anime_par}</p>
            )}
            {etape.intervenants && (
              <ul className="mt-1 text-sm text-forest/70">
                {etape.intervenants.map((i) => (
                  <li key={i.nom}>
                    {i.nom} — {i.role}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
    </ol>
  );
}
