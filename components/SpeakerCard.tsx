export function SpeakerCard({
  nom,
  fonction,
  bio,
  photoUrl,
  role,
}: {
  nom: string;
  fonction: string;
  bio?: string | null;
  photoUrl?: string | null;
  role?: string;
}) {
  const initiales = nom
    .split(" ")
    .map((m) => m[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="card-speaker">
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt={nom}
          className="mb-4 h-28 w-28 rounded-2xl object-cover"
        />
      ) : (
        <div className="mb-4 flex h-28 w-28 items-center justify-center rounded-2xl bg-forest-gradient font-display text-2xl font-black text-gold">
          {initiales}
        </div>
      )}
      <h3 className="font-display text-base font-bold text-forest">{nom}</h3>
      <p className="mt-1 text-sm font-semibold text-gold-dark">{fonction}</p>
      {role && <p className="mt-1 text-xs uppercase tracking-wide text-forest-light">{role}</p>}
      {bio && <p className="mt-2 text-xs text-forest/70">{bio}</p>}
    </div>
  );
}
