import { enveloppeEmail, boutonEmail } from "./layout";
import { formaterPrixFCFA, formaterDateLongue, formaterHeure } from "@/lib/utils";

interface EvenementInfo {
  titre: string;
  lieu: string;
  adresse: string;
  dateDebut: Date | string;
  heureDebut: string;
  heureFin: string;
}

interface InscriptionInfo {
  reference: string;
  prenom: string;
  passNom: string;
  montantTotal: number;
}

export function emailConfirmationReception(
  evenement: EvenementInfo,
  inscription: InscriptionInfo,
  lienPaiement: string
) {
  const contenu = `
    <h1 style="font-size:20px;margin:0 0 16px;">Bonjour ${inscription.prenom},</h1>
    <p>Nous avons bien reçu votre demande d'inscription à <strong>${evenement.titre}</strong>.</p>
    <p>Référence de votre commande : <strong>${inscription.reference}</strong></p>
    <p>Formule choisie : <strong>${inscription.passNom}</strong> — ${formaterPrixFCFA(inscription.montantTotal)}</p>
    <p>Pour finaliser votre inscription, merci d'effectuer le paiement (Orange Money, MTN MoMo, Moov Money ou Wave) puis de nous le signaler sur la page ci-dessous.</p>
    ${boutonEmail("Voir les instructions de paiement", lienPaiement)}
    <p style="font-size:13px;color:#4b5f55;">Votre place n'est garantie qu'après vérification de votre paiement par notre équipe.</p>
  `;
  return {
    sujet: `Votre demande d'inscription — ${inscription.reference}`,
    html: enveloppeEmail("Confirmation de réception", contenu),
  };
}

export function emailDeclarationPaiement(inscription: InscriptionInfo) {
  const contenu = `
    <h1 style="font-size:20px;margin:0 0 16px;">Bonjour ${inscription.prenom},</h1>
    <p>Nous avons bien enregistré votre déclaration de paiement pour la commande <strong>${inscription.reference}</strong>.</p>
    <p>Votre dossier est à présent <strong>en cours de vérification</strong> par notre équipe. Vous recevrez un e-mail de confirmation définitive dès que votre paiement aura été validé.</p>
  `;
  return {
    sujet: `Déclaration de paiement enregistrée (${inscription.reference})`,
    html: enveloppeEmail("Déclaration de paiement enregistrée", contenu),
  };
}

export function emailConfirmationDefinitive(
  evenement: EvenementInfo,
  inscription: InscriptionInfo,
  creneau?: { heureDebut: Date | string; heureFin: Date | string } | null
) {
  const creneauHtml = creneau
    ? `<p>Votre créneau attribué : <strong>${formaterHeure(creneau.heureDebut)} – ${formaterHeure(creneau.heureFin)}</strong></p>`
    : `<p>Votre créneau vous sera communiqué sur place le jour de l'événement.</p>`;

  const contenu = `
    <h1 style="font-size:20px;margin:0 0 16px;">Bonjour ${inscription.prenom},</h1>
    <p>Votre inscription à <strong>${evenement.titre}</strong> est <strong>confirmée</strong> ! 🎉</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f2;border-radius:12px;padding:16px;margin:16px 0;">
      <tr><td style="padding:4px 0;">📅 <strong>${formaterDateLongue(evenement.dateDebut)}</strong></td></tr>
      <tr><td style="padding:4px 0;">🕑 ${evenement.heureDebut} – ${evenement.heureFin}</td></tr>
      <tr><td style="padding:4px 0;">📍 ${evenement.lieu} — ${evenement.adresse}</td></tr>
      <tr><td style="padding:4px 0;">🎫 ${inscription.passNom} — Réf. ${inscription.reference}</td></tr>
    </table>
    ${creneauHtml}
    <p style="font-size:13px;color:#4b5f55;">Consignes pratiques : merci de présenter cet e-mail (ou votre référence) à l'accueil. Pensez à arriver 15 minutes avant votre créneau.</p>
  `;
  return {
    sujet: `Inscription confirmée — ${evenement.titre}`,
    html: enveloppeEmail("Inscription confirmée", contenu),
  };
}

export function emailRappelJ2(
  evenement: EvenementInfo,
  inscription: InscriptionInfo,
  creneau?: { heureDebut: Date | string; heureFin: Date | string } | null
) {
  const creneauHtml = creneau
    ? `<p>Votre créneau : <strong>${formaterHeure(creneau.heureDebut)} – ${formaterHeure(creneau.heureFin)}</strong></p>`
    : "";
  const contenu = `
    <h1 style="font-size:20px;margin:0 0 16px;">Rappel — ${evenement.titre}</h1>
    <p>Bonjour ${inscription.prenom}, l'événement approche !</p>
    <p>📅 ${formaterDateLongue(evenement.dateDebut)} · 🕑 ${evenement.heureDebut} – ${evenement.heureFin}</p>
    <p>📍 ${evenement.lieu} — ${evenement.adresse}</p>
    ${creneauHtml}
    <p>Au plaisir de vous y retrouver !</p>
  `;
  return {
    sujet: `Rappel — ${evenement.titre} dans 2 jours`,
    html: enveloppeEmail("Rappel événement", contenu),
  };
}

export function emailRefus(inscription: InscriptionInfo, motif: string) {
  const contenu = `
    <h1 style="font-size:20px;margin:0 0 16px;">Bonjour ${inscription.prenom},</h1>
    <p>Nous sommes désolés de vous informer que votre inscription (réf. <strong>${inscription.reference}</strong>) n'a pas pu être validée.</p>
    <p><strong>Motif :</strong> ${motif}</p>
    <p>Pour toute question ou pour organiser un remboursement, contactez-nous directement par WhatsApp au +225 01 02 90 23 99.</p>
  `;
  return {
    sujet: `Votre inscription n'a pas pu être validée (${inscription.reference})`,
    html: enveloppeEmail("Inscription non validée", contenu),
  };
}
