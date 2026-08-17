import { EvenementForm } from "@/components/admin/EvenementForm";

export const metadata = { title: "Nouvel événement" };

export default function NouvelEvenementPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-black text-forest">Nouvel événement</h1>
      <EvenementForm />
    </div>
  );
}
