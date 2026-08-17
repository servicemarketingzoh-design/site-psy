import { prisma } from "@/lib/prisma";
import { PassForm } from "@/components/admin/PassForm";

export const metadata = { title: "Nouveau pass" };
export const dynamic = "force-dynamic";

export default async function NouveauPassPage() {
  const evenements = await prisma.evenement.findMany({
    orderBy: { dateDebut: "desc" },
    select: { id: true, titre: true },
  });

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-black text-forest">Nouveau pass</h1>
      <PassForm evenements={evenements} />
    </div>
  );
}
