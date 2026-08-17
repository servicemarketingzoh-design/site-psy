import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { envoyerEmail } from "@/lib/email/send";
import { emailDeclarationPaiement } from "@/lib/email/templates";

const schema = z.object({
  reference: z.string().min(1),
  moyenPaiement: z.enum(["orange_money", "mtn_momo", "moov_money", "wave", "autre"]),
  referenceTransaction: z.string().trim().max(120).optional(),
});

/**
 * Le participant déclare avoir effectué son paiement (mobile money / Wave)
 * manuellement, hors passerelle. L'inscription passe en PAYE_A_VALIDER ;
 * l'admin vérifie ensuite la réception réelle des fonds avant de confirmer
 * (page /admin/inscriptions).
 */
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ erreur: "Données invalides." }, { status: 400 });
  }

  const { reference, moyenPaiement, referenceTransaction } = parsed.data;

  const inscription = await prisma.inscription.findUnique({
    where: { reference },
    include: { evenement: true, pass: true },
  });

  if (!inscription) {
    return NextResponse.json({ erreur: "Inscription introuvable." }, { status: 404 });
  }

  if (inscription.statut !== "EN_ATTENTE_PAIEMENT") {
    return NextResponse.json(
      { erreur: "Cette inscription n'est plus en attente de paiement." },
      { status: 409 }
    );
  }

  await prisma.$transaction([
    prisma.paiement.upsert({
      where: { inscriptionId: inscription.id },
      update: { moyenPaiement, referenceTransaction, statut: "DECLARE" },
      create: {
        inscriptionId: inscription.id,
        montant: inscription.montantTotal,
        moyenPaiement,
        referenceTransaction,
        statut: "DECLARE",
      },
    }),
    prisma.inscription.update({
      where: { id: inscription.id },
      data: { statut: "PAYE_A_VALIDER" },
    }),
  ]);

  const participants = inscription.participants as { prenom: string; email: string }[];
  const contact = participants[0];

  const { sujet, html } = emailDeclarationPaiement({
    reference: inscription.reference,
    prenom: contact.prenom,
    passNom: inscription.pass.nom,
    montantTotal: inscription.montantTotal,
  });

  await envoyerEmail(contact.email, sujet, html).catch((e) =>
    console.error("Échec envoi e-mail de déclaration de paiement :", e)
  );

  return NextResponse.json({ ok: true });
}
