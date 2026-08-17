import { redirect } from "next/navigation";

// La grille des intervenants est intégrée directement à la page événement
// (section ancrée #intervenants) pour une navigation plus fluide.
export default function IntervenantsRedirect({
  params,
}: {
  params: { slug: string };
}) {
  redirect(`/evenements/${params.slug}#intervenants`);
}
