import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: { reference: string } }
) {
  const inscription = await prisma.inscription.findUnique({
    where: { reference: params.reference },
    include: { evenement: true, pass: true, creneau: true },
  });

  if (!inscription) {
    return NextResponse.json({ erreur: "Inscription introuvable." }, { status: 404 });
  }

  return NextResponse.json({
    reference: inscription.reference,
    statut: inscription.statut,
    evenementTitre: inscription.evenement.titre,
    passNom: inscription.pass.nom,
    montantTotal: inscription.montantTotal,
    motifRefus: inscription.motifRefus,
    creneau: inscription.creneau
      ? {
          heureDebut: inscription.creneau.heureDebut,
          heureFin: inscription.creneau.heureFin,
        }
      : null,
  });
}
