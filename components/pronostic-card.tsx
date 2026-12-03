import { Lock } from "lucide-react";
import type { Pronostic, IndiceConfiance } from "@/lib/types";

const SPORT_COLORS: Record<string, string> = {
  Football: "var(--color-football)",
  Basketball: "var(--color-basketball)",
  "Hockey sur glace": "var(--color-hockey)",
};

interface PronosticCardProps {
  pronostic: Pronostic & {
    sport_nom: string;
    ligue_nom?: string | null;
    bookmaker_nom?: string | null;
  };
  // null/undefined si la RLS n'a renvoyé aucune ligne pour cet utilisateur
  analyseTexte?: string | null;
  indiceConfiance?: IndiceConfiance;
}

export function PronosticCard({
  pronostic,
  analyseTexte,
  indiceConfiance,
}: PronosticCardProps) {
  const confiance = indiceConfiance ?? pronostic.indice_confiance ?? 3;
  const couleurSport =
    SPORT_COLORS[pronostic.sport_nom] ?? "var(--color-ink-muted)";
  const estVerrouille = pronostic.acces === "vip" && !analyseTexte;

  const dateMatch = new Date(pronostic.date_match);
  const dateLisible = dateMatch.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
  const heureLisible = dateMatch.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: couleurSport }}
            aria-hidden="true"
          />
          <span className="text-sm text-ink-muted">{pronostic.sport_nom}</span>
        </div>
        {pronostic.acces === "vip" && (
          <span className="rounded-full bg-gold/15 px-2 py-0.5 text-xs font-medium text-gold">
            Accès VIP
          </span>
        )}
      </header>

      <div>
        <p className="text-base font-medium text-ink">
          {pronostic.equipe_domicile} – {pronostic.equipe_exterieur}
        </p>
        <p className="text-sm text-ink-muted">
          {pronostic.ligue_nom ? `${pronostic.ligue_nom}, ` : ""}
          {dateLisible} à {heureLisible}
        </p>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-base/40 px-3 py-2">
        <span className="text-sm text-ink-muted">{pronostic.type_marche}</span>
        {pronostic.cote_conseillee != null && (
          <span className="text-lg font-medium text-gold">
            {pronostic.cote_conseillee.toFixed(2)}
          </span>
        )}
      </div>

      <div
        className="flex items-center gap-1"
        aria-label={`Indice de confiance ${confiance} sur 5`}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={`h-1.5 w-1.5 rounded-full ${
              n <= confiance ? "bg-gold" : "bg-line"
            }`}
            aria-hidden="true"
          />
        ))}
      </div>

      {estVerrouille ? (
        <div className="relative overflow-hidden rounded-xl bg-base/40 p-3">
          <div
            className="flex flex-col gap-2 blur-[3px] select-none"
            aria-hidden="true"
          >
            <div className="h-2.5 w-full rounded bg-ink-muted/30" />
            <div className="h-2.5 w-4/5 rounded bg-ink-muted/30" />
            <div className="h-2.5 w-2/3 rounded bg-ink-muted/30" />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-surface/70 px-4 text-center">
            <Lock className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <p className="text-sm text-ink-muted">
              Analyse réservée aux membres VIP
            </p>
            <a href="/vip" className="text-sm font-medium text-gold">
              Débloquer l&apos;accès VIP
            </a>
          </div>
        </div>
      ) : (
        analyseTexte && (
          <p className="line-clamp-3 text-sm text-ink-muted">{analyseTexte}</p>
        )
      )}

      {pronostic.bookmaker_nom && (
        <p className="text-xs text-ink-muted">
          Recommandé chez {pronostic.bookmaker_nom}
        </p>
      )}
    </article>
  );
}
