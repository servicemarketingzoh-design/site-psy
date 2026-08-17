import bcrypt from "bcryptjs";

const TOURS_SALAGE = 10;

export async function hacherMotDePasse(motDePasse: string) {
  return bcrypt.hash(motDePasse, TOURS_SALAGE);
}

export async function verifierMotDePasse(motDePasse: string, hash: string) {
  return bcrypt.compare(motDePasse, hash);
}
