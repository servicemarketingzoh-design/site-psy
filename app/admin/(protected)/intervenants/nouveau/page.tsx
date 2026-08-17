import { IntervenantForm } from "@/components/admin/IntervenantForm";

export const metadata = { title: "Nouvel intervenant" };

export default function NouvelIntervenantPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-black text-forest">Nouvel intervenant</h1>
      <IntervenantForm />
    </div>
  );
}
