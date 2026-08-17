import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formaterPrixFCFA } from "@/lib/utils";

export const metadata = { title: "Pass & tarifs" };
export const dynamic = "force-dynamic";

export default async function AdminPassPage() {
  const pass = await prisma.pass.findMany({
    include: { evenement: true },
    orderBy: [{ evenementId: "asc" }, { ordre: "asc" }],
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-black text-forest">Pass &amp; tarifs</h1>
        <Link href="/admin/pass/nouveau" className="btn-primary !bg-forest !bg-none !text-white">
          + Nouveau pass
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-forest/5 text-left text-xs uppercase tracking-wide text-forest/50">
            <tr>
              <th className="px-4 py-3">Pass</th>
              <th className="px-4 py-3">Événement</th>
              <th className="px-4 py-3">Catégorie</th>
              <th className="px-4 py-3">Prix</th>
              <th className="px-4 py-3">Prestation</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {pass.map((p) => (
              <tr key={p.id} className="border-t border-forest/5">
                <td className="px-4 py-3 font-semibold text-forest">{p.nom}</td>
                <td className="px-4 py-3 text-forest/70">{p.evenement.titre}</td>
                <td className="px-4 py-3 text-forest/70">{p.categorie}</td>
                <td className="px-4 py-3 text-forest/70">
                  {formaterPrixFCFA(p.prix)}
                  {p.prixMax ? ` – ${formaterPrixFCFA(p.prixMax)}` : ""}
                </td>
                <td className="px-4 py-3 text-forest/70">{p.typePrestation}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-bold ${p.actif ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {p.actif ? "Actif" : "Inactif"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/pass/${p.id}`} className="font-semibold text-gold-dark hover:underline">
                    Modifier
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
