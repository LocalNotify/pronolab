import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Client Supabase pour les Server Components et Route Handlers.
 * Comme pour client.ts, c'est la clé "anon" + la session de l'utilisateur
 * courant (via les cookies) qui est utilisée : la RLS s'applique toujours.
 *
 * Une clé "service_role" (qui bypass la RLS) ne doit exister que côté
 * Edge Function de webhook de paiement en Phase 2 — jamais ici.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Appelé depuis un Server Component : sans effet si une
            // middleware rafraîchit déjà la session en parallèle.
          }
        },
      },
    }
  );
}
