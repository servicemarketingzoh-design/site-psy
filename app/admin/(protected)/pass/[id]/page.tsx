import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PassForm } from "@/components/admin/PassForm";

export const metadata = { title: "Modifier le pass" };
export const dynamic = "force-dynamic";

export default async function ModifierPassPage({ params }: { params: { id: string } }) {
  const [pass, evenements] = await Promise.all([
    prisma.pass.findUnique({ where: { id: params.id } }),
    prisma.evenement.findMany({ orderBy: { dateDebut: "desc" }, select: { id: true, titre: true } }),
  ]);

  if (!pass) notFound();

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-black text-forest">Modifier le pass</h1>
      <PassForm pass={pass} evenements={evenements} />
    </div>
  );
}
