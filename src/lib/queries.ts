import "server-only";
import { sql } from "./db";

export type Demande = {
  id: number;
  titre: string;
  description: string;
  categorie: string;
  type: string;
  quantite: string | null;
  budget: string | null;
  pays: string;
  localisation: string;
  date_limite: string | null;
  contact_nom: string;
  entreprise: string | null;
  /** Statut effectif : 'expiree' si la date limite est dépassée. */
  statut: string;
  created_at: Date;
  nb_propositions: number;
};

export type DemandePrivee = Demande & {
  email: string;
  telephone: string | null;
  token_hash: string;
  statut_brut: string;
};

export type Proposition = {
  id: number;
  demande_id: number;
  nom: string;
  entreprise: string | null;
  email: string;
  telephone: string | null;
  message: string;
  prix: string | null;
  created_at: Date;
};

/** Fiche publique : sans email ni téléphone (révélés à la demande, avec limitation anti-robots). */
export type Acteur = {
  id: number;
  nom: string;
  entreprise: string;
  profil: string;
  categories: string[];
  pays: string;
  localisation: string;
  description: string;
  site_web: string | null;
  has_telephone: boolean;
  created_at: Date;
};

export type ActeurPrive = Acteur & { email: string; telephone: string | null; token_hash: string };

/** Une demande « ouverte » dont la date limite est passée est considérée expirée. */
const STATUT_EFFECTIF = `CASE WHEN d.statut = 'ouverte' AND d.date_limite < current_date
  THEN 'expiree' ELSE d.statut END`;
const EST_OUVERTE = `(d.statut = 'ouverte' AND (d.date_limite IS NULL OR d.date_limite >= current_date))`;

const DEMANDE_PUBLIC_COLS = `
  d.id, d.titre, d.description, d.categorie, d.type, d.quantite, d.budget, d.pays,
  d.localisation, to_char(d.date_limite, 'YYYY-MM-DD') AS date_limite,
  d.contact_nom, d.entreprise, ${STATUT_EFFECTIF} AS statut, d.created_at,
  (SELECT count(*)::int FROM propositions p WHERE p.demande_id = d.id) AS nb_propositions
`;

export type DemandeFilters = {
  q?: string;
  categorie?: string;
  type?: string;
  pays?: string;
  lieu?: string;
  statut?: string;
};

export async function listDemandes(f: DemandeFilters = {}, limit = 60) {
  const where: string[] = [];
  const params: unknown[] = [];
  const p = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };
  if (f.q) {
    const ph = p(`%${f.q}%`);
    where.push(`(d.titre ILIKE ${ph} OR d.description ILIKE ${ph})`);
  }
  if (f.categorie) where.push(`d.categorie = ${p(f.categorie)}`);
  if (f.type) where.push(`d.type = ${p(f.type)}`);
  if (f.pays) where.push(`d.pays = ${p(f.pays)}`);
  if (f.lieu) where.push(`d.localisation ILIKE ${p(`%${f.lieu}%`)}`);
  const statut = f.statut || "ouverte";
  if (statut === "ouverte") where.push(EST_OUVERTE);
  else if (statut !== "toutes") where.push(`${STATUT_EFFECTIF} = ${p(statut)}`);
  const lim = p(limit);
  return sql<Demande>(
    `SELECT ${DEMANDE_PUBLIC_COLS} FROM demandes d
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY d.created_at DESC LIMIT ${lim}`,
    params,
  );
}

export async function getDemande(id: number) {
  const rows = await sql<Demande>(`SELECT ${DEMANDE_PUBLIC_COLS} FROM demandes d WHERE d.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function getDemandePrivee(id: number) {
  const rows = await sql<DemandePrivee>(
    `SELECT ${DEMANDE_PUBLIC_COLS}, d.email, d.telephone, d.token_hash, d.statut AS statut_brut
     FROM demandes d WHERE d.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function listPropositions(demandeId: number) {
  return sql<Proposition>(
    `SELECT * FROM propositions WHERE demande_id = $1 ORDER BY created_at ASC`,
    [demandeId],
  );
}

const ACTEUR_PUBLIC_COLS = `a.id, a.nom, a.entreprise, a.profil, a.categories, a.pays, a.localisation,
  a.description, a.site_web, (a.telephone IS NOT NULL) AS has_telephone, a.created_at`;

export type ActeurFilters = { q?: string; profil?: string; categorie?: string; pays?: string; lieu?: string };

export async function listActeurs(f: ActeurFilters = {}, limit = 90) {
  const where: string[] = [];
  const params: unknown[] = [];
  const p = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };
  if (f.q) {
    const ph = p(`%${f.q}%`);
    where.push(`(a.nom ILIKE ${ph} OR a.entreprise ILIKE ${ph} OR a.description ILIKE ${ph})`);
  }
  if (f.profil) where.push(`a.profil = ${p(f.profil)}`);
  if (f.categorie) where.push(`${p(f.categorie)} = ANY(a.categories)`);
  if (f.pays) where.push(`a.pays = ${p(f.pays)}`);
  if (f.lieu) where.push(`a.localisation ILIKE ${p(`%${f.lieu}%`)}`);
  const lim = p(limit);
  return sql<Acteur>(
    `SELECT ${ACTEUR_PUBLIC_COLS} FROM acteurs a
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY a.created_at DESC LIMIT ${lim}`,
    params,
  );
}

export async function getActeurPrive(id: number) {
  const rows = await sql<ActeurPrive>(
    `SELECT ${ACTEUR_PUBLIC_COLS}, a.email, a.telephone, a.token_hash FROM acteurs a WHERE a.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function getStats() {
  const rows = await sql<{
    demandes_ouvertes: number;
    propositions: number;
    acteurs: number;
    pourvues: number;
  }>(`SELECT
      (SELECT count(*)::int FROM demandes d WHERE ${EST_OUVERTE}) AS demandes_ouvertes,
      (SELECT count(*)::int FROM propositions) AS propositions,
      (SELECT count(*)::int FROM acteurs) AS acteurs,
      (SELECT count(*)::int FROM demandes WHERE statut = 'pourvue') AS pourvues`);
  return rows[0];
}

/* ---------- Administration ---------- */

export type Signalement = {
  id: number;
  cible_type: string;
  cible_id: number;
  raison: string;
  details: string | null;
  email: string | null;
  created_at: Date;
  cible_titre: string | null;
};

export async function listSignalementsOuverts() {
  return sql<Signalement>(
    `SELECT s.*, CASE s.cible_type
        WHEN 'demande' THEN (SELECT titre FROM demandes WHERE id = s.cible_id)
        WHEN 'acteur' THEN (SELECT entreprise FROM acteurs WHERE id = s.cible_id)
      END AS cible_titre
     FROM signalements s WHERE NOT s.traite ORDER BY s.created_at DESC LIMIT 200`,
  );
}

export async function adminDernieresDemandes() {
  return sql<Demande & { email: string }>(
    `SELECT ${DEMANDE_PUBLIC_COLS}, d.email FROM demandes d ORDER BY d.created_at DESC LIMIT 100`,
  );
}

export async function adminDernieresPropositions() {
  return sql<Proposition & { demande_titre: string }>(
    `SELECT p.*, d.titre AS demande_titre FROM propositions p
     JOIN demandes d ON d.id = p.demande_id ORDER BY p.created_at DESC LIMIT 100`,
  );
}

export async function adminDerniersActeurs() {
  return sql<Acteur & { email: string }>(
    `SELECT ${ACTEUR_PUBLIC_COLS}, a.email FROM acteurs a ORDER BY a.created_at DESC LIMIT 100`,
  );
}
