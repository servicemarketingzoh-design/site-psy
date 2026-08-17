import { formaterPrixFCFA } from "@/lib/utils";

const LIBELLE_CATEGORIE: Record<string, string> = {
  SOLO: "Solo",
  DUO: "Duo",
  SOUTIEN: "Soutien",
};

export function PassCard({
  nom,
  categorie,
  prix,
  prixMax,
  description,
  selectionne,
  onSelect,
}: {
  nom: string;
  categorie: string;
  prix: number;
  prixMax?: number | null;
  description: string;
  selectionne?: boolean;
  onSelect?: () => void;
}) {
  const contenu = (
    <div
      className={`banner-price flex h-full flex-col gap-2 border-2 transition ${
        selectionne ? "border-forest scale-[1.02]" : "border-transparent"
      }`}
    >
      <span className="text-xs font-bold uppercase tracking-wide text-forest-dark/70">
        {LIBELLE_CATEGORIE[categorie] ?? categorie}
      </span>
      <span className="font-display text-lg font-black">{nom}</span>
      <span className="font-display text-2xl font-black">
        {prixMax ? `${formaterPrixFCFA(prix)} / ${formaterPrixFCFA(prixMax)}` : formaterPrixFCFA(prix)}
      </span>
      <p className="text-sm text-forest-dark/80">{description}</p>
    </div>
  );

  if (!onSelect) return contenu;

  return (
    <button type="button" onClick={onSelect} className="h-full w-full text-left">
      {contenu}
    </button>
  );
}
