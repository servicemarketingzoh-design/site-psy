const CONTACTS = {
  whatsapp: "+225 01 02 90 23 99",
  telegram: "+225 07 02 91 99 84",
  facebook: "@ThePsychol",
  instagram: "@ThePsychol225",
  tiktok: "@ThePsychol225",
};

/** Enveloppe HTML commune à tous les e-mails transactionnels, aux couleurs de la marque. */
export function enveloppeEmail(titre: string, contenuHtml: string) {
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${titre}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f4f2;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f2;padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;max-width:560px;width:100%;">
            <tr>
              <td style="background:linear-gradient(135deg,#1B4332,#2D6A4F);padding:28px 32px;text-align:center;">
                <div style="font-family:Arial,Helvetica,sans-serif;font-weight:900;font-size:22px;letter-spacing:0.5px;color:#ffffff;">
                  Psy<span style="color:#F1C40F;">Ψ</span>chol
                </div>
                <div style="color:#F1C40F;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-top:4px;">
                  ThePsychol × Nature Thérapeutique
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;color:#1B4332;font-size:15px;line-height:1.6;">
                ${contenuHtml}
              </td>
            </tr>
            <tr>
              <td style="background-color:#1B4332;padding:24px 32px;color:#e9f5ee;font-size:12px;text-align:center;">
                <p style="margin:0 0 8px;">ThePsychol — en partenariat avec Nature Thérapeutique</p>
                <p style="margin:0 0 8px;">
                  WhatsApp : ${CONTACTS.whatsapp} · Telegram : ${CONTACTS.telegram}
                </p>
                <p style="margin:0;color:#F1C40F;">
                  Facebook ${CONTACTS.facebook} · Instagram ${CONTACTS.instagram} · TikTok ${CONTACTS.tiktok}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function boutonEmail(texte: string, url: string) {
  return `<div style="text-align:center;margin:24px 0;">
    <a href="${url}" style="background:linear-gradient(135deg,#D4A017,#F1C40F);color:#1B4332;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:999px;display:inline-block;">${texte}</a>
  </div>`;
}
