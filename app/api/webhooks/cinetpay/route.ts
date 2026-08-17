import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifierPaiementCinetpay, moyenPaiementDepuisOperateur } from "@/lib/cinetpay";
import { envoyerEmail } from "@/lib/email/send";
import { emailPaiementRecu } from "@/lib/email/templates";

/**
 * Webhook serveur-à-serveur CinetPay. Ne fait jamais confiance au payload
 * reçu tel quel : on revérifie systématiquement le statut de la transaction
 * auprès de l'API CinetPay avant de mettre quoi que ce soit à jour.
 */
export async function POST(request: Request) {
  let transactionId: string | undefined;

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const body = await request.json().catch(() => ({}));
    transactionId = body.cpm_trans_id ?? body.transaction_id;
  } else {
    const form = await request.formData().catch(() => null);
    transactionId = form?.get("cpm_trans_id")?.toString() ?? form?.get("transaction_id")?.toString();
  }

  if (!transactionId) {
    return NextResponse.json({ erreur: "transaction_id manquant." }, { status: 400 });
  }

  const inscription = await prisma.inscription.findUnique({
    where: { reference: transactionId },
    include: { evenement: true, pass: true },
  });

  if (!inscription) {
    // On répond 200 pour éviter les retentatives infinies de CinetPay sur
    // une référence qui ne nous concerne pas / plus.
    return NextResponse.json({ ok: true, ignore: true });
  }

  const verification = await verifierPaiementCinetpay(transactionId);
  const statutCinetpay = verification.data?.status;

  const paiement = await prisma.paiement.upsert({
    where: { referenceCinetpay: transactionId },
    update: {
      statut: statutCinetpay === "ACCEPTED" ? "REUSSI" : statutCinetpay === "REFUSED" ? "ECHOUE" : "INITIE",
      moyenPaiement: moyenPaiementDepuisOperateur(verification.data?.operator_id, verification.data?.payment_method),
      payload: verification as unknown as any,
    },
    create: {
      inscriptionId: inscription.id,
      montant: inscription.montantTotal,
      referenceCinetpay: transactionId,
      statut: statutCinetpay === "ACCEPTED" ? "REUSSI" : statutCinetpay === "REFUSED" ? "ECHOUE" : "INITIE",
      moyenPaiement: moyenPaiementDepuisOperateur(verification.data?.operator_id, verification.data?.payment_method),
      payload: verification as unknown as any,
    },
  });

  if (statutCinetpay === "ACCEPTED" && inscription.statut === "EN_ATTENTE_PAIEMENT") {
    await prisma.inscription.update({
      where: { id: inscription.id },
      data: { statut: "PAYE_A_VALIDER" },
    });

    const participants = inscription.participants as { prenom: string; email: string }[];
    const contact = participants[0];

    const { sujet, html } = emailPaiementRecu({
      reference: inscription.reference,
      prenom: contact.prenom,
      passNom: inscription.pass.nom,
      montantTotal: inscription.montantTotal,
    });

    await envoyerEmail(contact.email, sujet, html).catch((e) =>
      console.error("Échec envoi e-mail paiement reçu :", e)
    );
  }

  return NextResponse.json({ ok: true, statut: paiement.statut });
}
