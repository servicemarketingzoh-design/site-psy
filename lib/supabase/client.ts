import { createBrowserClient } from "@supabase/ssr";

/**
 * Client Supabase pour usage côté navigateur (formulaire de connexion admin).
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
