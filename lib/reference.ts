import { prisma } from "@/lib/prisma";

/**
 * Génère une référence de commande unique au format AMT-2026-000123
 * (préfixe basé sur les initiales de l'événement + année + compteur).
 */
export async function genererReferenceInscription(
  evenementTitre: string,
  annee: number
) {
  const prefixe = initiales(evenementTitre);
  const compte = await prisma.inscription.count({
    where: { reference: { startsWith: `${prefixe}-${annee}-` } },
  });
  const numero = String(compte + 1).padStart(6, "0");
  return `${prefixe}-${annee}-${numero}`;
}

function initiales(titre: string) {
  const mots = titre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z' ]/g, "")
    .split(/[\s']+/)
    .filter(Boolean);
  const sigle = mots.map((m) => m[0]).join("").toUpperCase();
  return sigle.slice(0, 4) || "EVT";
}
