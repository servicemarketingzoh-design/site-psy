import { enregistrerEvenement, supprimerEvenement } from "@/app/admin/actions";

interface EvenementValeurs {
  id?: string;
  slug?: string;
  titre?: string;
  theme?: string | null;
  accroche?: string | null;
  occasion?: string | null;
  dateDebut?: Date;
  dateFin?: Date;
  heureDebut?: string;
  heureFin?: string;
  lieu?: string;
  adresse?: string;
  description?: string;
  modeCreneaux?: string;
  intervenantsSimultanes?: number;
  dureeCreneauMinutes?: number;
  statut?: string;
}

function versDatetimeLocal(date?: Date) {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 16);
}

export function EvenementForm({ evenement }: { evenement?: EvenementValeurs }) {
  return (
    <div className="space-y-6 rounded-2xl bg-white p-6 shadow-sm">
    <form action={enregistrerEvenement} className="space-y-6">
      {evenement?.id && <input type="hidden" name="id" value={evenement.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Titre" name="titre" defaultValue={evenement?.titre} required />
        <Champ label="Slug (URL)" name="slug" defaultValue={evenement?.slug} required />
        <Champ label="Thème" name="theme" defaultValue={evenement?.theme ?? ""} />
        <Champ label="Accroche" name="accroche" defaultValue={evenement?.accroche ?? ""} />
      </div>

      <Champ label="Occasion" name="occasion" defaultValue={evenement?.occasion ?? ""} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ
          label="Date/heure de début"
          name="dateDebut"
          type="datetime-local"
          defaultValue={versDatetimeLocal(evenement?.dateDebut)}
          required
        />
        <Champ
          label="Date/heure de fin"
          name="dateFin"
          type="datetime-local"
          defaultValue={versDatetimeLocal(evenement?.dateFin)}
          required
        />
        <Champ label="Heure de début (affichage)" name="heureDebut" defaultValue={evenement?.heureDebut} required />
        <Champ label="Heure de fin (affichage)" name="heureFin" defaultValue={evenement?.heureFin} required />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Lieu" name="lieu" defaultValue={evenement?.lieu} required />
        <Champ label="Adresse complète" name="adresse" defaultValue={evenement?.adresse} required />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-forest">Description</label>
        <textarea
          name="description"
          required
          rows={4}
          defaultValue={evenement?.description}
          className="w-full rounded-lg border border-forest/20 px-3 py-2"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-sm font-semibold text-forest">Mode créneaux</label>
          <select
            name="modeCreneaux"
            defaultValue={evenement?.modeCreneaux ?? "MANUEL"}
            className="w-full rounded-lg border border-forest/20 px-3 py-2"
          >
            <option value="MANUEL">Manuel</option>
            <option value="LIBRE_SERVICE">Libre-service</option>
          </select>
        </div>
        <Champ
          label="Intervenants simultanés"
          name="intervenantsSimultanes"
          type="number"
          defaultValue={String(evenement?.intervenantsSimultanes ?? 1)}
        />
        <Champ
          label="Durée créneau (min)"
          name="dureeCreneauMinutes"
          type="number"
          defaultValue={String(evenement?.dureeCreneauMinutes ?? 20)}
        />
        <div>
          <label className="mb-1 block text-sm font-semibold text-forest">Statut</label>
          <select
            name="statut"
            defaultValue={evenement?.statut ?? "BROUILLON"}
            className="w-full rounded-lg border border-forest/20 px-3 py-2"
          >
            <option value="BROUILLON">Brouillon</option>
            <option value="PUBLIE">Publié</option>
            <option value="ARCHIVE">Archivé</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-end pt-2">
        <button type="submit" className="btn-primary !bg-forest !bg-none !text-white">
          Enregistrer
        </button>
      </div>
    </form>
      {evenement?.id && (
        <form action={supprimerEvenement} className="border-t border-forest/10 pt-4">
          <input type="hidden" name="id" value={evenement.id} />
          <button className="text-sm font-semibold text-red-600 hover:underline">
            Supprimer l&apos;événement
          </button>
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
