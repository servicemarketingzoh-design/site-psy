export function formaterPrixFCFA(montant: number) {
  return new Intl.NumberFormat("fr-FR").format(montant) + " F CFA";
}

export function formaterDateLongue(date: Date | string) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}

export function formaterHeure(date: Date | string) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(date));
}

/** Valide un numéro ivoirien : +225 suivi de 10 chiffres. */
export function telephoneIvoirienValide(valeur: string) {
  const nettoye = valeur.replace(/[\s.-]/g, "");
  return /^(\+225)?0?[0-9]{10}$/.test(nettoye);
}

export function formaterTelephoneIvoirien(valeur: string) {
  const chiffres = valeur.replace(/\D/g, "");
  const local = chiffres.startsWith("225") ? chiffres.slice(3) : chiffres;
  return `+225 ${local}`;
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export const LIBELLES_STATUT_INSCRIPTION: Record<string, string> = {
  EN_ATTENTE_PAIEMENT: "En attente de paiement",
  PAYE_A_VALIDER: "Payé — à valider",
  CONFIRME: "Confirmé",
  REFUSE: "Refusé",
  ANNULE: "Annulé",
};

export const LIBELLES_TYPE_PRESTATION: Record<string, string> = {
  ECOUTE: "Écoute psychologique",
  CONSULTATION: "Consultation psychologique",
  AUCUNE: "—",
};
