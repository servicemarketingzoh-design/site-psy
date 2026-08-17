/**
 * Crée (ou met à jour) un compte administrateur dans la table AdminUser,
 * avec un mot de passe haché (bcrypt). Aucun service externe requis.
 *
 * Usage :
 *   npx tsx scripts/creer-admin.ts "Israël IRIE" israel@yeshcom.ci MotDePasseSolide! SUPER_ADMIN
 *   npx tsx scripts/creer-admin.ts "Équipe ThePsychol" equipe@thepsychol.com MotDePasseSolide! ADMIN
 */
import { PrismaClient } from "@prisma/client";
import { hacherMotDePasse } from "../lib/admin/password";

const prisma = new PrismaClient();

async function main() {
  const [nom, email, motDePasse, role = "ADMIN"] = process.argv.slice(2);

  if (!nom || !email || !motDePasse) {
    console.error(
      'Usage: npx tsx scripts/creer-admin.ts "Nom complet" email@exemple.com MotDePasse [SUPER_ADMIN|ADMIN|EQUIPE]'
    );
    process.exit(1);
  }

  if (motDePasse.length < 8) {
    throw new Error("Le mot de passe doit faire au moins 8 caractères.");
  }

  const motDePasseHash = await hacherMotDePasse(motDePasse);

  await prisma.adminUser.upsert({
    where: { email: email.toLowerCase() },
    update: { nom, motDePasseHash, role: role as any, actif: true },
    create: { nom, email: email.toLowerCase(), motDePasseHash, role: role as any },
  });

  console.log(`Compte admin créé/mis à jour : ${nom} <${email}> — rôle ${role}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
