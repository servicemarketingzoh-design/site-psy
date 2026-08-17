import { NextResponse, type NextRequest } from "next/server";
import { NOM_COOKIE_SESSION, verifierJetonSession } from "@/lib/admin/session";

/**
 * Protège toutes les routes /admin/* (hors /admin/login) : redirige vers la
 * page de connexion si aucune session admin valide n'est présente.
 */
export async function middleware(request: NextRequest) {
  const jeton = request.cookies.get(NOM_COOKIE_SESSION)?.value;
  const adminId = jeton ? await verifierJetonSession(jeton) : null;

  const { pathname } = request.nextUrl;
  const estPageLogin = pathname === "/admin/login";
  const estRouteAdmin = pathname.startsWith("/admin");

  if (estRouteAdmin && !estPageLogin && !adminId) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (estPageLogin && adminId) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
