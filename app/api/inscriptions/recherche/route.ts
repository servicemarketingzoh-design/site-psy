import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference")?.trim();
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (!reference || !email) {
    return NextResponse.json(
      { erreur: "Référence et e-mail requis." },
      { status: 400 }
    );
  }

  const inscription = await prisma.inscription.findUnique({
    where: { reference },
  });

  if (!inscription) {
    return NextResponse.json({ erreur: "Aucune inscription trouvée." }, { status: 404 });
  }

  const participants = inscription.participants as { email: string }[];
  const correspond = participants.some(
    (p) => p.email?.toLowerCase() === email
  );

  if (!correspond) {
    return NextResponse.json({ erreur: "Aucune inscription trouvée." }, { status: 404 });
  }

  return NextResponse.json({ reference: inscription.reference });
}
