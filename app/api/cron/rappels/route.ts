import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { envoyerEmail } from "@/lib/email/send";
import { emailRappelJ2 } from "@/lib/email/templates";

/**
 * Envoie les rappels J-2 pour les inscriptions confirmées d'événements ayant
 * lieu dans 2 jours. Destiné à être appelé par un cron Vercel quotidien
 * (voir vercel.json) — protégé par CRON_SECRET.
 */
export async function GET(request: Request) {
  const secret = request.headers.get("authorization");
  if (process.env.CRON_SECRET && secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  }

  const dansDeuxJours = new Date();
  dansDeuxJours.setUTCDate(dansDeuxJours.getUTCDate() + 2);
  const debut = new Date(Date.UTC(dansDeuxJours.getUTCFullYear(), dansDeuxJours.getUTCMonth(), dansDeuxJours.getUTCDate()));
  const fin = new Date(debut);
  fin.setUTCDate(fin.getUTCDate() + 1);

  const inscriptions = await prisma.inscription.findMany({
    where: {
      statut: "CONFIRME",
      rappelEnvoye: false,
      evenement: { dateDebut: { gte: debut, lt: fin } },
    },
    include: { evenement: true, pass: true, creneau: true },
  });

  let envoyes = 0;
  for (const inscription of inscriptions) {
    const participants = inscription.participants as { prenom: string; email: string }[];
    const contact = participants[0];

    const { sujet, html } = emailRappelJ2(
      {
        titre: inscription.evenement.titre,
        lieu: inscription.evenement.lieu,
        adresse: inscription.evenement.adresse,
        dateDebut: inscription.evenement.dateDebut,
        heureDebut: inscription.evenement.heureDebut,
        heureFin: inscription.evenement.heureFin,
      },
      {
        reference: inscription.reference,
        prenom: contact.prenom,
        passNom: inscription.pass.nom,
        montantTotal: inscription.montantTotal,
      },
      inscription.creneau
    );

    await envoyerEmail(contact.email, sujet, html);
    await prisma.inscription.update({ where: { id: inscription.id }, data: { rappelEnvoye: true } });
    envoyes += 1;
  }

  return NextResponse.json({ ok: true, envoyes });
}
