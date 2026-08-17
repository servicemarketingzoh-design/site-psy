import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EvenementForm } from "@/components/admin/EvenementForm";

export const metadata = { title: "Modifier l'événement" };
export const dynamic = "force-dynamic";

export default async function ModifierEvenementPage({ params }: { params: { id: string } }) {
  const evenement = await prisma.evenement.findUnique({ where: { id: params.id } });
  if (!evenement) notFound();

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-black text-forest">Modifier l&apos;événement</h1>
      <EvenementForm evenement={evenement} />
    </div>
  );
}
