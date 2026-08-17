import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { IntervenantForm } from "@/components/admin/IntervenantForm";

export const metadata = { title: "Modifier l'intervenant" };
export const dynamic = "force-dynamic";

export default async function ModifierIntervenantPage({ params }: { params: { id: string } }) {
  const intervenant = await prisma.intervenant.findUnique({ where: { id: params.id } });
  if (!intervenant) notFound();

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-black text-forest">Modifier l&apos;intervenant</h1>
      <IntervenantForm intervenant={intervenant} />
    </div>
  );
}
