import { enregistrerPass, supprimerPass } from "@/app/admin/actions";

interface PassValeurs {
  id?: string;
  evenementId?: string;
  nom?: string;
  categorie?: string;
  prix?: number;
  prixMax?: number | null;
  description?: string;
  quota?: number | null;
  typePrestation?: string;
  ordre?: number;
  actif?: boolean;
}

export function PassForm({
  pass,
  evenements,
}: {
  pass?: PassValeurs;
  evenements: { id: string; titre: string }[];
}) {
  return (
    <div className="space-y-6 rounded-2xl bg-white p-6 shadow-sm">
      <form action={enregistrerPass} className="space-y-4">
        {pass?.id && <input type="hidden" name="id" value={pass.id} />}

        <div>
          <label className="mb-1 block text-sm font-semibold text-forest">Événement</label>
          <select
            name="evenementId"
            required
            defaultValue={pass?.evenementId}
            className="w-full rounded-lg border border-forest/20 px-3 py-2"
          >
            {evenements.map((e) => (
              <option key={e.id} value={e.id}>
                {e.titre}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Champ label="Nom du pass" name="nom" defaultValue={pass?.nom} required />
          <div>
            <label className="mb-1 block text-sm font-semibold text-forest">Catégorie</label>
            <select
              name="categorie"
              defaultValue={pass?.categorie ?? "SOLO"}
              className="w-full rounded-lg border border-forest/20 px-3 py-2"
            >
              <option value="SOLO">Solo</option>
              <option value="DUO">Duo</option>
              <option value="SOUTIEN">Soutien</option>
            </select>
          </div>
          <Champ label="Prix (F CFA)" name="prix" type="number" defaultValue={String(pass?.prix ?? "")} required />
          <Champ
            label="Prix max (palier libre, optionnel)"
            name="prixMax"
            type="number"
            defaultValue={pass?.prixMax ? String(pass.prixMax) : ""}
          />
          <div>
            <label className="mb-1 block text-sm font-semibold text-forest">Type de prestation</label>
            <select
              name="typePrestation"
              defaultValue={pass?.typePrestation ?? "AUCUNE"}
              className="w-full rounded-lg border border-forest/20 px-3 py-2"
            >
              <option value="ECOUTE">Écoute psychologique</option>
              <option value="CONSULTATION">Consultation psychologique</option>
              <option value="AUCUNE">Aucune (soutien)</option>
            </select>
          </div>
          <Champ label="Quota (optionnel)" name="quota" type="number" defaultValue={pass?.quota ? String(pass.quota) : ""} />
          <Champ label="Ordre d'affichage" name="ordre" type="number" defaultValue={String(pass?.ordre ?? 0)} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-forest">Description</label>
          <textarea
            name="description"
            required
            rows={2}
            defaultValue={pass?.description}
            className="w-full rounded-lg border border-forest/20 px-3 py-2"
          />
        </div>

        <label className="flex items-center gap-2 text-sm font-semibold text-forest">
          <input type="checkbox" name="actif" defaultChecked={pass?.actif ?? true} />
          Pass actif (visible sur le site)
        </label>

        <div className="flex justify-end pt-2">
          <button type="submit" className="btn-primary !bg-forest !bg-none !text-white">
            Enregistrer
          </button>
        </div>
      </form>
      {pass?.id && (
        <form action={supprimerPass} className="border-t border-forest/10 pt-4">
          <input type="hidden" name="id" value={pass.id} />
          <button className="text-sm font-semibold text-red-600 hover:underline">Supprimer ce pass</button>
        </form>
      )}
    </div>
  );
}

function Champ({
  label,
  name,
  defaultValue,
  required,
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-forest">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-forest/20 px-3 py-2"
      />
    </div>
  );
}
