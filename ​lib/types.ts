// Types de domaine correspondant au schéma Supabase (supabase/schema.sql).
// Pas de génération automatique pour l'instant : à faire évoluer à la main
// en même temps que le script SQL tant que le schéma bouge vite.

export type Role = "user" | "admin";
export type Acces = "gratuit" | "vip";
export type StatutResultat =
  | "en_attente"
  | "gagne"
  | "perdu"
  | "rembourse"
  | "annule";

export interface Utilisateur {
  id: string;
  email: string;
  nom: string | null;
  role: Role;
  vip_expire_le: string | null; // ISO timestamp ; null = pas VIP
  created_at: string;
}

export interface Sport {
  id: string;
  nom: string;
}

export interface Ligue {
  id: string;
  sport_id: string;
  nom: string;
  pays: string | null;
  created_at: string;
}

export interface BookmakerAffilie {
  id: string;
  nom: string;
  logo_url: string | null;
  lien_affiliation: string | null; // null tant que l'accord n'est pas signé
  code_promo: string | null;
  actif: boolean;
  created_at: string;
}

export interface Pronostic {
  id: string;
  sport_id: string;
  ligue_id: string | null;
  bookmaker_id: string | null;
  equipe_domicile: string;
  equipe_exterieur: string;
  date_match: string; // ISO timestamp
  type_marche: string; // '1X2', 'Over/Under', 'Handicap asiatique', ...
  cote_conseillee: number | null;
  acces: Acces;
  indice_confiance: IndiceConfiance | null;
  statut_resultat: StatutResultat;
  created_by: string | null;
  published_at: string | null;
  created_at: string;
}

export interface PronosticAnalyse {
  pronostic_id: string;
  analyse_texte: string;
}

/**
 * Forme renvoyée par :
 *   supabase.from('pronostics').select('*, pronostics_analyses(analyse_texte)')
 *
 * `pronostics_analyses` vaut `null` quand la RLS a filtré la ligne (utilisateur
 * non-VIP sur un pronostic VIP) : c'est ce champ qu'il faut tester pour afficher
 * l'état verrouillé, jamais `acces` seul.
 */
export interface PronosticAvecAnalyse extends Pronostic {
  pronostics_analyses: Pick<PronosticAnalyse, "analyse_texte"> | null;
}

// Indice de confiance affiché comme 1 à 5 points sur la carte
export type IndiceConfiance = 1 | 2 | 3 | 4 | 5;
