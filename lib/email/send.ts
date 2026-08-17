import { Resend } from "resend";

let resendClient: Resend | null = null;

function getResend() {
  if (!process.env.RESEND_API_KEY) {
    console.warn(
      "RESEND_API_KEY absente — l'e-mail suivant a été ignoré (mode développement)."
    );
    return null;
  }
  if (!resendClient) resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
}

export async function envoyerEmail(destinataire: string, sujet: string, html: string) {
  const client = getResend();
  const expediteur = process.env.EMAIL_FROM ?? "ThePsychol <evenements@thepsychol.com>";

  if (!client) {
    console.info(`[email:dev] À: ${destinataire} — Sujet: ${sujet}`);
    return { simule: true };
  }

  return client.emails.send({
    from: expediteur,
    to: destinataire,
    subject: sujet,
    html,
  });
}
