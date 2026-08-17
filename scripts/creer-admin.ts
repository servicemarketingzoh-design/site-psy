/**
 * Crée un compte administrateur : utilisateur Supabase Auth + ligne AdminUser
 * correspondante en base. Nécessite SUPABASE_SERVICE_ROLE_KEY (clé secrète,
 * jamais exposée côté client).
 *
 * Usage :
 *   npx tsx scripts/creer-admin.ts "Israël IRIE" israel@yeshcom.ci MotDePasseSolide! SUPER_ADMIN
 *   npx tsx scripts/creer-admin.ts "Équipe ThePsychol" equipe@thepsychol.com MotDePasseSolide! ADMIN
 */
import { createClient } from "@supabase/supabase-js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [nom, email, motDePasse, role = "ADMIN"] = process.argv.slice(2);

  if (!nom || !email || !motDePasse) {
    console.error(
      'Usage: npx tsx scripts/creer-admin.ts "Nom complet" email@exemple.com MotDePasse [SUPER_ADMIN|ADMIN|EQUIPE]'
    );
    process.exit(1);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être définis dans l'environnement."
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: motDePasse,
    email_confirm: true,
  });

  if (error) {
    throw new Error(`Échec de la création du compte Supabase Auth : ${error.message}`);
  }

  await prisma.adminUser.upsert({
    where: { id: data.user.id },
    update: { nom, email: email.toLowerCase(), role: role as any, actif: true },
    create: { id: data.user.id, nom, email: email.toLowerCase(), role: role as any },
  });

  console.log(`Compte admin créé : ${nom} <${email}> — rôle ${role}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
