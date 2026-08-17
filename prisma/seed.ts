import { PrismaClient, CategoriePass, TypePrestation, StatutEvenement, ModeCreneaux } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seed — Art'mosphere Thérapeutique");

  // ---------------------------------------------------------------------
  // Intervenants réels (réutilisables sur de futurs événements)
  // ---------------------------------------------------------------------
  const intervenantsData = [
    {
      nom: "Mensah Cassandra",
      fonction: "Art-thérapeute",
      bio: null,
    },
    {
      nom: "Niamba Icken Philippe Maclean",
      fonction: "Juriste fiscaliste",
      bio: "Bénévole au CPA (protection animale) — Engagé dans l'action sociale et humanitaire",
    },
    {
      nom: "Adou Sarah",
      fonction: "Psychologue clinicienne",
      bio: null,
    },
    {
      nom: "Vioutou Jennifer",
      fonction: "PCA Cercle de bienveillance et de solidarité",
      bio: "Responsable Événementiel — Promotrice RDV du bien-être mental",
    },
    {
      nom: "Fredy Bodo",
      fonction: "Psychologue clinicien",
      bio: null,
    },
  ];

  const intervenants: Record<string, string> = {};
  for (const data of intervenantsData) {
    const intervenant = await prisma.intervenant.upsert({
      where: { id: `seed-${slugify(data.nom)}` },
      update: data,
      create: { id: `seed-${slugify(data.nom)}`, ...data },
    });
    intervenants[data.nom] = intervenant.id;
  }

  // ---------------------------------------------------------------------
  // Événement : Art'mosphere Thérapeutique
  // ---------------------------------------------------------------------
  const evenement = await prisma.evenement.upsert({
    where: { slug: "art-mosphere-therapeutique" },
    update: {},
    create: {
      slug: "art-mosphere-therapeutique",
      titre: "Art'mosphere Thérapeutique",
      theme: "Art'mosphere Thérapeutique",
      accroche: "Déjà 1 an de plus",
      occasion:
        "1er anniversaire de ThePsychol — célébration de l'année écoulée du 31 août 2025 au 31 août 2026",
      dateDebut: new Date("2026-09-12T14:00:00+00:00"),
      dateFin: new Date("2026-09-12T19:00:00+00:00"),
      heureDebut: "14h00",
      heureFin: "19h00",
      lieu: "Cocody Riviera 3 — Cité Alabra",
      adresse: "Cocody Riviera 3, Cité Alabra, Abidjan, Côte d'Ivoire",
      description:
        "ThePsychol fête son premier anniversaire en partenariat avec Nature Thérapeutique, le Cercle de Bienveillance et de Solidarité et Art Thérapie Ci. Une après-midi dédiée à la santé mentale : écoutes psychologiques, networking, art-thérapie, panel de témoignages, méditation pleine conscience et un agapé convivial.",
      programme: [
        { ordre: 1, titre: "Écoutes psychologiques avec la Team ThePsychol" },
        { ordre: 2, titre: "Networking" },
        {
          ordre: 3,
          titre: "Session d'Art-thérapie",
          anime_par: "Mensah Cassandra",
        },
        {
          ordre: 4,
          titre: "Panel : « Quand mon exutoire m'a sauvé de la mort »",
          intervenants: [
            { nom: "Adou Sarah", role: "Psychologue clinicienne" },
            { nom: "Mensah Cassandra", role: "Art-thérapeute" },
            { nom: "Niamba Icken", role: "Témoignage" },
          ],
        },
        {
          ordre: 5,
          titre: "Méditation pleine conscience",
          anime_par: "Vioutou Jennifer",
        },
        { ordre: 6, titre: "Un agapé (moment de partage)" },
      ],
      contacts: {
        telephone_whatsapp: "+225 01 02 90 23 99",
        telegram: "+225 07 02 91 99 84",
        autre_contact: "+225 07 02 91 99 84",
        facebook: "@ThePsychol",
        instagram: "@ThePsychol225",
        tiktok: "@ThePsychol225",
      },
      modeCreneaux: ModeCreneaux.MANUEL,
      intervenantsSimultanes: 1,
      dureeCreneauMinutes: 20,
      statut: StatutEvenement.PUBLIE,
      logosPartenaires: [
        "ThePsychol",
        "Nature Thérapeutique",
        "Cercle de Bienveillance et de Solidarité",
        "Art Thérapie Ci",
      ],
    },
  });

  // Liaison événement <-> intervenants avec leur rôle dans CET événement
  const liaisons = [
    { nom: "Mensah Cassandra", role: "Session d'Art-thérapie", ordre: 1 },
    { nom: "Adou Sarah", role: "Panel — Psychologue clinicienne", ordre: 2 },
    { nom: "Niamba Icken Philippe Maclean", role: "Panel — Témoignage", ordre: 3 },
    { nom: "Vioutou Jennifer", role: "Méditation pleine conscience", ordre: 4 },
    { nom: "Fredy Bodo", role: "Psychologue clinicien — Écoutes psychologiques", ordre: 5 },
  ];

  for (const l of liaisons) {
    await prisma.evenementIntervenant.upsert({
      where: {
        evenementId_intervenantId_roleDansEvenement: {
          evenementId: evenement.id,
          intervenantId: intervenants[l.nom],
          roleDansEvenement: l.role,
        },
      },
      update: { ordre: l.ordre },
      create: {
        evenementId: evenement.id,
        intervenantId: intervenants[l.nom],
        roleDansEvenement: l.role,
        ordre: l.ordre,
      },
    });
  }

  // ---------------------------------------------------------------------
  // Grille tarifaire officielle
  // ---------------------------------------------------------------------
  const passData = [
    {
      nom: "Pass Green",
      categorie: CategoriePass.SOLO,
      prix: 10000,
      prixMax: null,
      description: "Accès à l'événement + écoute psychologique",
      typePrestation: TypePrestation.ECOUTE,
      ordre: 1,
    },
    {
      nom: "Pass Blue",
      categorie: CategoriePass.SOLO,
      prix: 25000,
      prixMax: null,
      description: "Accès à l'événement + consultation psychologique",
      typePrestation: TypePrestation.CONSULTATION,
      ordre: 2,
    },
    {
      nom: "Pass Yellow",
      categorie: CategoriePass.DUO,
      prix: 15000,
      prixMax: null,
      description: "Accès à l'événement + écoute psychologique (2 personnes)",
      typePrestation: TypePrestation.ECOUTE,
      ordre: 3,
    },
    {
      nom: "Pass Gold",
      categorie: CategoriePass.DUO,
      prix: 45000,
      prixMax: null,
      description: "Accès à l'événement + consultation psychologique (2 personnes)",
      typePrestation: TypePrestation.CONSULTATION,
      ordre: 4,
    },
    {
      nom: "Pass Soutien",
      categorie: CategoriePass.SOUTIEN,
      prix: 30000,
      prixMax: 50000,
      description: "Don de soutien libre à deux paliers (30 000 F CFA ou 50 000 F CFA)",
      typePrestation: TypePrestation.AUCUNE,
      ordre: 5,
    },
  ];

  for (const p of passData) {
    const existing = await prisma.pass.findFirst({
      where: { evenementId: evenement.id, nom: p.nom },
    });
    if (existing) {
      await prisma.pass.update({ where: { id: existing.id }, data: p });
    } else {
      await prisma.pass.create({ data: { ...p, evenementId: evenement.id } });
    }
  }

  console.log("Seed terminé : événement 'Art'mosphere Thérapeutique' publié avec 5 intervenants et 5 pass.");
}

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
