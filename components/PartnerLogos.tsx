export function PartnerLogos({ partenaires }: { partenaires: string[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {partenaires.map((p) => (
        <span
          key={p}
          className="rounded-full border border-forest/15 bg-white px-4 py-2 text-xs font-semibold text-forest shadow-sm"
        >
          {p}
        </span>
      ))}
    </div>
  );
}
