import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { initierPaiementCinetpay } from "@/lib/cinetpay";

const schema = z.object({ reference: z.string().min(1) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ erreur: "Référence manquante." }, { status: 400 });
  }

  const inscription = await prisma.inscription.findUnique({
    where: { reference: parsed.data.reference },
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

  const participants = inscription.participants as {
    nom: string;
    prenom: string;
    telephone: string;
    email: string;
  }[];
  const contact = participants[0];

  try {
    const { paymentUrl } = await initierPaiementCinetpay({
      transactionId: inscription.reference,
      montant: inscription.montantTotal,
      description: `${inscription.evenement.titre} — ${inscription.pass.nom}`,
      clientNom: contact.nom,
      clientPrenom: contact.prenom,
      clientEmail: contact.email,
      clientTelephone: contact.telephone,
    });

    await prisma.paiement.upsert({
      where: { referenceCinetpay: inscription.reference },
      update: { statut: "INITIE", montant: inscription.montantTotal },
      create: {
        inscriptionId: inscription.id,
        montant: inscription.montantTotal,
        statut: "INITIE",
        referenceCinetpay: inscription.reference,
      },
    });

    return NextResponse.json({ paymentUrl });
  } catch (e: any) {
    console.error("Erreur initialisation paiement CinetPay :", e);
    return NextResponse.json(
      { erreur: e.message ?? "Échec de l'initialisation du paiement." },
      { status: 502 }
    );
  }
}
