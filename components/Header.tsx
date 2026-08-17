import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-forest/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-black text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-gradient text-forest-dark">
            Ψ
          </span>
          The<span className="text-gold">Psychol</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-white/90 md:flex">
          <Link href="/" className="hover:text-gold">Accueil</Link>
          <Link href="/evenements/art-mosphere-therapeutique" className="hover:text-gold">
            Art&apos;mosphere Thérapeutique
          </Link>
          <Link href="/mon-inscription" className="hover:text-gold">Mon inscription</Link>
          <Link href="/contact" className="hover:text-gold">Contact</Link>
        </nav>
        <Link
          href="/evenements/art-mosphere-therapeutique/inscription"
          className="btn-primary !px-4 !py-2 !text-xs"
        >
          S&apos;inscrire
        </Link>
      </div>
    </header>
  );
}
