import { SignJWT, jwtVerify } from "jose";

export const NOM_COOKIE_SESSION = "session_admin";
export const DUREE_SESSION_SECONDES = 60 * 60 * 24 * 7; // 7 jours

function cleSecrete() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error(
      "SESSION_SECRET manquant dans l'environnement (obligatoire pour signer les sessions admin)."
    );
  }
  return new TextEncoder().encode(secret);
}

/** Signe un jeton de session contenant l'id de l'AdminUser connecté. */
export async function creerJetonSession(adminId: string) {
  return new SignJWT({ sub: adminId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DUREE_SESSION_SECONDES}s`)
    .sign(cleSecrete());
}

/** Vérifie un jeton de session et renvoie l'id de l'admin, ou null si invalide/expiré. */
export async function verifierJetonSession(jeton: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(jeton, cleSecrete());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
