"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin/auth";
import { verifierMotDePasse } from "@/lib/admin/password";
import { NOM_COOKIE_SESSION, DUREE_SESSION_SECONDES, creerJetonSession } from "@/lib/admin/session";
import { envoyerEmail } from "@/lib/email/send";
import { emailConfirmationDefinitive, emailRefus } from "@/lib/email/templates";

// ---------------------------------------------------------------------------
// Authentification
// ---------------------------------------------------------------------------

export async function connecterAdmin(_prevState: { erreur?: string } | undefined, formData: FormData) {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const motDePasse = String(formData.get("motDePasse") ?? "");

  const admin = await prisma.adminUser.findUnique({ where: { email } });
  if (!admin || !admin.actif) {
    return { erreur: "Identifiants incorrects ou compte inconnu." };
  }

  const motDePasseValide = await verifierMotDePasse(motDePasse, admin.motDePasseHash);
  if (!motDePasseValide) {
    return { erreur: "Identifiants incorrects ou compte inconnu." };
  }

  const jeton = await creerJetonSession(admin.id);
  cookies().set(NOM_COOKIE_SESSION, jeton, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DUREE_SESSION_SECONDES,
  });

  redirect("/admin/dashboard");
}

export async function deconnecterAdmin() {
  cookies().delete(NOM_COOKIE_SESSION);
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Événements
// ---------------------------------------------------------------------------

export async function enregistrerEvenement(formData: FormData) {
  await requireAdmin();

  const id = formData.get("id")?.toString();
  const data = {
    slug: String(formData.get("slug")),
    titre: String(formData.get("titre")),
    theme: formData.get("theme")?.toString() || null,
    accroche: formData.get("accroche")?.toString() || null,
    occasion: formData.get("occasion")?.toString() || null,
    dateDebut: new Date(String(formData.get("dateDebut"))),
    dateFin: new Date(String(formData.get("dateFin"))),
    heureDebut: String(formData.get("heureDebut")),
    heureFin: String(formData.get("heureFin")),
    lieu: String(formData.get("lieu")),
    adresse: String(formData.get("adresse")),
    description: String(formData.get("description")),
    modeCreneaux: String(formData.get("modeCreneaux")) as "MANUEL" | "LIBRE_SERVICE",
    intervenantsSimultanes: Number(formData.get("intervenantsSimultanes") ?? 1),
    dureeCreneauMinutes: Number(formData.get("dureeCreneauMinutes") ?? 20),
    statut: String(formData.get("statut")) as "BROUILLON" | "PUBLIE" | "ARCHIVE",
  };

  if (id) {
    await prisma.evenement.update({ where: { id }, data });
  } else {
    await prisma.evenement.create({ data });
  }

  revalidatePath("/admin/evenements");
  redirect("/admin/evenements");
}

export async function supprimerEvenement(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.evenement.delete({ where: { id } });
  revalidatePath("/admin/evenements");
}

// ---------------------------------------------------------------------------
// Intervenants
// ---------------------------------------------------------------------------

export async function enregistrerIntervenant(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id")?.toString();
  const data = {
    nom: String(formData.get("nom")),
    fonction: String(formData.get("fonction")),
    bio: formData.get("bio")?.toString() || null,
    photoUrl: formData.get("photoUrl")?.toString() || null,
  };

  if (id) {
    await prisma.intervenant.update({ where: { id }, data });
  } else {
    await prisma.intervenant.create({ data });
  }

  revalidatePath("/admin/intervenants");
  redirect("/admin/intervenants");
}

export async function supprimerIntervenant(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.intervenant.delete({ where: { id } });
  revalidatePath("/admin/intervenants");
}

export async function lierIntervenantEvenement(formData: FormData) {
  await requireAdmin();
  await prisma.evenementIntervenant.create({
    data: {
      evenementId: String(formData.get("evenementId")),
      intervenantId: String(formData.get("intervenantId")),
      roleDansEvenement: String(formData.get("roleDansEvenement")),
      ordre: Number(formData.get("ordre") ?? 0),
    },
  });
  revalidatePath("/admin/intervenants");
}

export async function delierIntervenantEvenement(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.evenementIntervenant.delete({ where: { id } });
  revalidatePath("/admin/intervenants");
}

// ---------------------------------------------------------------------------
// Pass
// ---------------------------------------------------------------------------

export async function enregistrerPass(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id")?.toString();
  const prixMaxRaw = formData.get("prixMax")?.toString();
  const data = {
    evenementId: String(formData.get("evenementId")),
    nom: String(formData.get("nom")),
    categorie: String(formData.get("categorie")) as "SOLO" | "DUO" | "SOUTIEN",
    prix: Number(formData.get("prix")),
    prixMax: prixMaxRaw ? Number(prixMaxRaw) : null,
    description: String(formData.get("description")),
    quota: formData.get("quota") ? Number(formData.get("quota")) : null,
    typePrestation: String(formData.get("typePrestation")) as "ECOUTE" | "CONSULTATION" | "AUCUNE",
    ordre: Number(formData.get("ordre") ?? 0),
    actif: formData.get("actif") === "on",
  };

  if (id) {
    await prisma.pass.update({ where: { id }, data });
  } else {
    await prisma.pass.create({ data });
  }

  revalidatePath("/admin/pass");
  redirect("/admin/pass");
}

export async function supprimerPass(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.pass.delete({ where: { id } });
  revalidatePath("/admin/pass");
}

// ---------------------------------------------------------------------------
// Créneaux
// ---------------------------------------------------------------------------

export async function creerCreneau(formData: FormData) {
  await requireAdmin();
  const capacite = Number(formData.get("capacite") ?? 1);
  await prisma.creneau.create({
    data: {
      evenementId: String(formData.get("evenementId")),
      heureDebut: new Date(String(formData.get("heureDebut"))),
      heureFin: new Date(String(formData.get("heureFin"))),
      capacite,
      placesRestantes: capacite,
      typePrestation: String(formData.get("typePrestation")) as "ECOUTE" | "CONSULTATION",
      intervenantId: formData.get("intervenantId")?.toString() || null,
    },
  });
  revalidatePath("/admin/creneaux");
}

export async function supprimerCreneau(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.creneau.delete({ where: { id } });
  revalidatePath("/admin/creneaux");
}

// ---------------------------------------------------------------------------
// Inscriptions — validation / refus / attribution de créneau
// ---------------------------------------------------------------------------

export async function validerInscription(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const creneauId = formData.get("creneauId")?.toString() || null;

  const inscription = await prisma.$transaction(async (tx) => {
    if (creneauId) {
      const creneau = await tx.creneau.findUnique({ where: { id: creneauId } });
      if (!creneau || creneau.placesRestantes < 1) {
        throw new Error("Ce créneau n'a plus de place disponible.");
      }
      await tx.creneau.update({
        where: { id: creneauId },
        data: { placesRestantes: { decrement: 1 } },
      });
    }

    await tx.paiement.updateMany({
      where: { inscriptionId: id },
      data: { statut: "VERIFIE" },
    });

    return tx.inscription.update({
      where: { id },
      data: { statut: "CONFIRME", creneauId },
      include: { evenement: true, pass: true, creneau: true },
    });
  });

  const participants = inscription.participants as { prenom: string; email: string }[];
  const contact = participants[0];

  const { sujet, html } = emailConfirmationDefinitive(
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

  await envoyerEmail(contact.email, sujet, html).catch((e) =>
    console.error("Échec envoi e-mail de confirmation définitive :", e)
  );

  revalidatePath("/admin/inscriptions");
}

export async function refuserInscription(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const motif = String(formData.get("motif"));

  if (!motif.trim()) throw new Error("Le motif de refus est obligatoire.");

  const [inscription] = await prisma.$transaction([
    prisma.inscription.update({
      where: { id },
      data: { statut: "REFUSE", motifRefus: motif },
    }),
    prisma.paiement.updateMany({
      where: { inscriptionId: id },
      data: { statut: "REFUSE", noteAdmin: motif },
    }),
  ]);

  const participants = inscription.participants as { prenom: string; email: string }[];
  const contact = participants[0];

  const { sujet, html } = emailRefus(
    {
      reference: inscription.reference,
      prenom: contact.prenom,
      passNom: "",
      montantTotal: inscription.montantTotal,
    },
    motif
  );

  await envoyerEmail(contact.email, sujet, html).catch((e) =>
    console.error("Échec envoi e-mail de refus :", e)
  );

  revalidatePath("/admin/inscriptions");
}
