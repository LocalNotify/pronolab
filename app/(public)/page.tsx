import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PronosticCard } from "@/components/pronostic-card";
import type { PronosticAvecAnalyse } from "@/lib/types";

export default async function AccueilPage() {
  const supabase = await createClient();

  const maintenant = new Date();
  const debutJour = new Date(
    Date.UTC(
      maintenant.getUTCFullYear(),
      maintenant.getUTCMonth(),
      maintenant.getUTCDate(),
      0,
      0,
      0
    )
  );
  const finJour = new Date(
    Date.UTC(
      maintenant.getUTCFullYear(),
      maintenant.getUTCMonth(),
      maintenant.getUTCDate(),
      23,
      59,
      59
    )
  );

  const { data } = await supabase
    .from("pronostics")
    .select(
      "*, sports(nom), ligues(nom), bookmakers_affilies(nom), pronostics_analyses(analyse_texte)"
    )
    .gte("date_match", debutJour.toISOString())
    .lte("date_match", finJour.toISOString())
    .order("date_match", { ascending: true })
    .limit(5);

  const pronosticsDuJour = (data ?? []) as unknown as Array<
    PronosticAvecAnalyse & {
      sports: { nom: string };
      ligues: { nom: string } | null;
      bookmakers_affilies: { nom: string } | null;
    }
  >;

  return (
    <main className="mx-auto flex max-w-lg flex-col gap-8 px-4 py-8">
      <section className="flex flex-col items-center gap-3 text-center">
        <p className="text-sm text-ink-muted">
          Football, Basketball et Hockey sur glace
        </p>
        <h1 className="text-2xl font-semibold text-ink">
          Des pronostics appuyés sur l&apos;analyse, pas sur l&apos;instinct
        </h1>
        <p className="text-sm text-ink-muted">
          Cotes comparées, forme récente et indice de confiance sur chaque
          pronostic.
        </p>
        <Link
          href="/pronostics"
          className="mt-1 rounded-full bg-gold px-5 py-2 text-sm font-medium text-[var(--color-base)]"
        >
          Voir tous les pronostics
        </Link>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium text-ink">Pronostics du jour</h2>

        {pronosticsDuJour.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Aucun pronostic publié aujourd&apos;hui pour l&apos;instant.
            Revenez bientôt, ou consultez le catalogue complet.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {pronosticsDuJour.map((p) => (
              <PronosticCard
                key={p.id}
                pronostic={{
                  ...p,
                  sport_nom: p.sports.nom,
                  ligue_nom: p.ligues?.nom,
                  bookmaker_nom: p.bookmakers_affilies?.nom,
                }}
                analyseTexte={p.pronostics_analyses?.analyse_texte}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
