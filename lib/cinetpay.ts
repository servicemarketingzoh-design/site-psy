/**
 * Intégration CinetPay (mobile money Côte d'Ivoire + carte bancaire).
 * Doc : https://docs.cinetpay.com/
 */

const CINETPAY_BASE_URL = "https://api-checkout.cinetpay.com/v2";

interface InitierPaiementParams {
  transactionId: string; // = référence de l'inscription (ex. AMT-2026-000123)
  montant: number; // en F CFA
  description: string;
  clientNom: string;
  clientPrenom: string;
  clientEmail: string;
  clientTelephone: string;
}

interface CinetpayInitReponse {
  code: string;
  message: string;
  data?: {
    payment_token: string;
    payment_url: string;
  };
}

export async function initierPaiementCinetpay(params: InitierPaiementParams) {
  const apikey = process.env.CINETPAY_API_KEY;
  const siteId = process.env.CINETPAY_SITE_ID;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

  if (!apikey || !siteId) {
    throw new Error(
      "CINETPAY_API_KEY / CINETPAY_SITE_ID manquants dans l'environnement."
    );
  }

  const body = {
    apikey,
    site_id: siteId,
    transaction_id: params.transactionId,
    amount: params.montant,
    currency: "XOF",
    description: params.description,
    customer_name: params.clientNom,
    customer_surname: params.clientPrenom,
    customer_email: params.clientEmail,
    customer_phone_number: params.clientTelephone,
    notify_url: `${baseUrl}/api/webhooks/cinetpay`,
    return_url: `${baseUrl}/confirmation/${params.transactionId}`,
    channels: "ALL", // Orange Money, MTN MoMo, Moov Money, carte bancaire
    lang: "fr",
  };

  const res = await fetch(`${CINETPAY_BASE_URL}/payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const json = (await res.json()) as CinetpayInitReponse;

  if (json.code !== "201" || !json.data) {
    throw new Error(
      `Échec d'initialisation du paiement CinetPay : ${json.message ?? "erreur inconnue"}`
    );
  }

  return {
    paymentUrl: json.data.payment_url,
    paymentToken: json.data.payment_token,
  };
}

interface CinetpayCheckReponse {
  code: string;
  message: string;
  data?: {
    status: "ACCEPTED" | "REFUSED" | "PENDING" | string;
    payment_method?: string;
    amount?: string;
    operator_id?: string;
  };
}

/**
 * Vérifie le statut réel d'une transaction auprès de CinetPay (à utiliser
 * dans le webhook, qui ne doit jamais faire confiance aveuglément à son
 * payload sans confirmation serveur-à-serveur).
 */
export async function verifierPaiementCinetpay(transactionId: string) {
  const apikey = process.env.CINETPAY_API_KEY;
  const siteId = process.env.CINETPAY_SITE_ID;

  const res = await fetch(`${CINETPAY_BASE_URL}/payment/check`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apikey,
      site_id: siteId,
      transaction_id: transactionId,
    }),
  });

  const json = (await res.json()) as CinetpayCheckReponse;
  return json;
}

export function moyenPaiementDepuisOperateur(operatorId?: string, methode?: string) {
  const source = `${operatorId ?? ""} ${methode ?? ""}`.toLowerCase();
  if (source.includes("orange")) return "orange_money";
  if (source.includes("mtn")) return "mtn_momo";
  if (source.includes("moov")) return "moov_money";
  if (source.includes("card") || source.includes("visa") || source.includes("master"))
    return "carte";
  return "autre";
}
