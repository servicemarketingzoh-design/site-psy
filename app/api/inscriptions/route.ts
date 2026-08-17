import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { genererReferenceInscription } from "@/lib/reference";
import { envoyerEmail } from "@/lib/email/send";
import { emailConfirmationReception } from "@/lib/email/templates";

const participantSchema = z.object({
  nom: z.string().min(1),
  prenom: z.string().min(1),
  telephone: z.string().min(8),
  email: z.string().email(),
});

const inscriptionSchema = z.object({
  evenementId: z.string().min(1),
  passId: z.string().min(1),
  participants: z.array(participantSchema).min(1).max(2),
  montantTotal: z.number().int().positive(),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = inscriptionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { erreur: "Données d'inscription invalides.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { evenementId, passId, participants, montantTotal } = parsed.data;

  const [evenement, pass] = await Promise.all([
    prisma.evenement.findUnique({ where: { id: evenementId } }),
    prisma.pass.findUnique({ where: { id: passId } }),
  ]);

  if (!evenement || evenement.statut !== "PUBLIE") {
    return NextResponse.json({ erreur: "Événement introuvable." }, { status: 404 });
  }
  if (!pass || pass.evenementId !== evenement.id || !pass.actif) {
    return NextResponse.json({ erreur: "Formule introuvable." }, { status: 404 });
  }

  const attendu = pass.categorie === "DUO" ? 2 : 1;
  if (participants.length !== attendu) {
    return NextResponse.json(
      { erreur: `Cette formule requiert ${attendu} participant(s).` },
      { status: 400 }
    );
  }

  // Le montant est recalculé côté serveur pour éviter toute manipulation
  // depuis le client — sauf pour le pass Soutien, à palier libre.
  let montantValide = pass.prix;
  if (pass.prixMax) {
    montantValide =
      montantTotal === pass.prix || montantTotal === pass.prixMax
        ? montantTotal
        : pass.prix;
  }

  const annee = evenement.dateDebut.getUTCFullYear();
  const reference = await genererReferenceInscription(evenement.titre, annee);

  const inscription = await prisma.inscription.create({
    data: {
      reference,
      evenementId: evenement.id,
      passId: pass.id,
      participants,
      montantTotal: montantValide,
      qualification: pass.typePrestation,
      statut: "EN_ATTENTE_PAIEMENT",
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const lienPaiement = `${baseUrl}/evenements/${evenement.slug}/paiement?reference=${reference}`;
  const premierParticipant = participants[0];

  const { sujet, html } = emailConfirmationReception(
    {
      titre: evenement.titre,
      lieu: evenement.lieu,
      adresse: evenement.adresse,
      dateDebut: evenement.dateDebut,
      heureDebut: evenement.heureDebut,
      heureFin: evenement.heureFin,
    },
    {
      reference,
      prenom: premierParticipant.prenom,
      passNom: pass.nom,
      montantTotal: montantValide,
    },
    lienPaiement
  );

  await envoyerEmail(premierParticipant.email, sujet, html).catch((e) =>
    console.error("Échec envoi e-mail de confirmation de réception :", e)
  );

  return NextResponse.json({ reference: inscription.reference }, { status: 201 });
}
