import { enregistrerIntervenant, supprimerIntervenant } from "@/app/admin/actions";

interface IntervenantValeurs {
  id?: string;
  nom?: string;
  fonction?: string;
  bio?: string | null;
  photoUrl?: string | null;
}

export function IntervenantForm({ intervenant }: { intervenant?: IntervenantValeurs }) {
  return (
    <div className="space-y-6 rounded-2xl bg-white p-6 shadow-sm">
      <form action={enregistrerIntervenant} className="space-y-4">
        {intervenant?.id && <input type="hidden" name="id" value={intervenant.id} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-forest">Nom complet</label>
            <input
              name="nom"
              required
              defaultValue={intervenant?.nom}
              className="w-full rounded-lg border border-forest/20 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-forest">Fonction</label>
            <input
              name="fonction"
              required
              defaultValue={intervenant?.fonction}
              className="w-full rounded-lg border border-forest/20 px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-forest">Bio (optionnel)</label>
          <textarea
            name="bio"
            rows={3}
            defaultValue={intervenant?.bio ?? ""}
            className="w-full rounded-lg border border-forest/20 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-forest">URL photo (optionnel)</label>
          <input
            name="photoUrl"
            defaultValue={intervenant?.photoUrl ?? ""}
            className="w-full rounded-lg border border-forest/20 px-3 py-2"
          />
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" className="btn-primary !bg-forest !bg-none !text-white">
            Enregistrer
          </button>
        </div>
      </form>
      {intervenant?.id && (
        <form action={supprimerIntervenant} className="border-t border-forest/10 pt-4">
          <input type="hidden" name="id" value={intervenant.id} />
          <button className="text-sm font-semibold text-red-600 hover:underline">
            Supprimer l&apos;intervenant
          </button>
        </form>
      )}
    </div>
  );
}
