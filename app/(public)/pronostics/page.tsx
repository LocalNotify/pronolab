import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PronosticCard } from "@/components/pronostic-card";
import type { PronosticAvecAnalyse } from "@/lib/types";

const SPORTS = ["Football", "Basketball", "Hockey sur glace"] as const;

type FiltresActifs = { sport?: string; acces?: string };

function hrefAvecFiltre(
  actuel: FiltresActifs,
  cle: "sport" | "acces",
  valeur?: string
) {
  const params = new URLSearchParams();
  const sport = cle === "sport" ? valeur : actuel.sport;
  const acces = cle === "acces" ? valeur : actuel.acces;
  if (sport) params.set("sport", sport);
  if (acces) params.set("acces", acces);
  const qs = params.toString();
  return qs ? `/pronostics?${qs}` : "/pronostics";
}

function classePilule(active: boolean) {
  return `rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 ${
    active
      ? "border-gold bg-gold/15 text-gold"
      : "border-line bg-surface text-ink-muted"
  }`;
}

interface PageProps {
  searchParams: Promise<FiltresActifs>;
}

export default async function PronosticsPage({ searchParams }: PageProps) {
  const { sport, acces } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("pronostics")
    .select(
      "*, sports!inner(nom), ligues(nom), bookmakers_affilies(nom), pronostics_analyses(analyse_texte)"
    )
    .order("date_match", { ascending: true })
    .limit(50);

  if (sport) {
    query = query.eq("sports.nom", sport);
  }
  if (acces === "gratuit" || acces === "vip") {
    query = query.eq("acces", acces);
  }

  const { data, error } = await query;

  const pronostics = (data ?? []) as unknown as Array<
    PronosticAvecAnalyse & {
      sports: { nom: string };
      ligues: { nom: string } | null;
      bookmakers_affilies: { nom: string } | null;
    }
  >;

  return (
    <main className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-6">
      <h1 className="text-xl font-medium text-ink">Tous les pronostics</h1>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Link
            href={hrefAvecFiltre({ sport, acces }, "sport", undefined)}
            aria-current={!sport ? "true" : undefined}
            className={classePilule(!sport)}
          >
            Tout
          </Link>
          {SPORTS.map((s) => (
            <Link
              key={s}
              href={hrefAvecFiltre({ sport, acces }, "sport", s)}
              aria-current={sport === s ? "true" : undefined}
              className={classePilule(sport === s)}
            >
              {s}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={hrefAvecFiltre({ sport, acces }, "acces", undefined)}
            aria-current={!acces ? "true" : undefined}
            className={classePilule(!acces)}
          >
            Tous
          </Link>
          <Link
            href={hrefAvecFiltre({ sport, acces }, "acces", "gratuit")}
            aria-current={acces === "gratuit" ? "true" : undefined}
            className={classePilule(acces === "gratuit")}
          >
            Gratuit
          </Link>
          <Link
            href={hrefAvecFiltre({ sport, acces }, "acces", "vip")}
            aria-current={acces === "vip" ? "true" : undefined}
            className={classePilule(acces === "vip")}
          >
            VIP
          </Link>
        </div>
      </div>

      {error && (
        <p className="text-sm text-loss">
          Impossible de charger les pronostics pour le moment.
        </p>
      )}

      {!error && pronostics.length === 0 && (
        <p className="text-sm text-ink-muted">
          Aucun pronostic ne correspond à ces filtres pour l&apos;instant.
        </p>
      )}

      <div className="flex flex-col gap-3">
        {pronostics.map((p) => (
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
    </main>
  );
}
