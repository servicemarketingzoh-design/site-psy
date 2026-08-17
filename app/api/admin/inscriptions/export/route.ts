import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { NOM_COOKIE_SESSION, verifierJetonSession } from "@/lib/admin/session";

function echapperCSV(valeur: string) {
  if (/[",\n;]/.test(valeur)) return `"${valeur.replace(/"/g, '""')}"`;
  return valeur;
}

export async function GET(request: Request) {
  const jeton = cookies().get(NOM_COOKIE_SESSION)?.value;
  const adminId = jeton ? await verifierJetonSession(jeton) : null;

  if (!adminId) {
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  }
  const admin = await prisma.adminUser.findUnique({ where: { id: adminId } });
  if (!admin || !admin.actif) {
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const evenementId = searchParams.get("evenementId") ?? undefined;
  const statut = searchParams.get("statut") ?? undefined;
  const passId = searchParams.get("passId") ?? undefined;

  const inscriptions = await prisma.inscription.findMany({
    where: {
      evenementId,
      statut: statut ? (statut as any) : undefined,
      passId: passId || undefined,
    },
    include: { pass: true, evenement: true, creneau: true },
    orderBy: { createdAt: "desc" },
  });

  const entetes = [
    "Référence",
    "Événement",
    "Pass",
    "Statut",
    "Montant (F CFA)",
    "Qualification",
    "Créneau",
    "Participant(s)",
    "Téléphone(s)",
    "E-mail(s)",
    "Date d'inscription",
  ];

  const lignes = inscriptions.map((i) => {
    const participants = i.participants as { nom: string; prenom: string; telephone: string; email: string }[];
    return [
      i.reference,
      i.evenement.titre,
      i.pass.nom,
      i.statut,
      String(i.montantTotal),
      i.qualification ?? "",
      i.creneau ? new Date(i.creneau.heureDebut).toISOString() : "",
      participants.map((p) => `${p.prenom} ${p.nom}`).join(" / "),
      participants.map((p) => p.telephone).join(" / "),
      participants.map((p) => p.email).join(" / "),
      i.createdAt.toISOString(),
    ]
      .map(echapperCSV)
      .join(";");
  });

  const csv = [entetes.join(";"), ...lignes].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inscriptions.csv"`,
    },
  });
}
