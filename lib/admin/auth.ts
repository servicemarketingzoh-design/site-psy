import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

/**
 * Vérifie qu'un admin est connecté (session Supabase valide) et possède une
 * ligne active dans AdminUser. Redirige vers /admin/login sinon.
 * Le middleware protège déjà les routes /admin/*, cette fonction sert de
 * seconde barrière + récupère le profil (nom, rôle) pour l'affichage.
 */
export async function requireAdmin() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) redirect("/admin/login");

  const adminUser = await prisma.adminUser.findUnique({
    where: { email: user!.email!.toLowerCase() },
  });

  if (!adminUser || !adminUser.actif) redirect("/admin/login");

  return adminUser;
}
