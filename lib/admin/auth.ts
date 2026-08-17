import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NOM_COOKIE_SESSION, verifierJetonSession } from "@/lib/admin/session";

/**
 * Vérifie qu'un admin est connecté (cookie de session valide, signé) et
 * possède une ligne active dans AdminUser. Redirige vers /admin/login sinon.
 * Le middleware protège déjà les routes /admin/*, cette fonction sert de
 * seconde barrière + récupère le profil (nom, rôle) pour l'affichage.
 */
export async function requireAdmin() {
  const jeton = cookies().get(NOM_COOKIE_SESSION)?.value;
  const adminId = jeton ? await verifierJetonSession(jeton) : null;

  if (!adminId) redirect("/admin/login");

  const adminUser = await prisma.adminUser.findUnique({ where: { id: adminId } });

  if (!adminUser || !adminUser.actif) redirect("/admin/login");

  return adminUser;
}
