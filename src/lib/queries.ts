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
  localisation: string;
  date_limite: string | null;
  contact_nom: string;
  entreprise: string | null;
  statut: string;
  created_at: Date;
  nb_propositions: number;
};

export type DemandePrivee = Demande & {
  email: string;
  telephone: string | null;
  token: string;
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

export type Acteur = {
  id: number;
  nom: string;
  entreprise: string;
  profil: string;
  categories: string[];
  localisation: string;
  description: string;
  email: string;
  telephone: string | null;
  site_web: string | null;
  created_at: Date;
};

const DEMANDE_PUBLIC_COLS = `
  d.id, d.titre, d.description, d.categorie, d.type, d.quantite, d.budget,
  d.localisation, to_char(d.date_limite, 'YYYY-MM-DD') AS date_limite,
  d.contact_nom, d.entreprise, d.statut, d.created_at,
  (SELECT count(*)::int FROM propositions p WHERE p.demande_id = d.id) AS nb_propositions
`;

export type DemandeFilters = {
  q?: string;
  categorie?: string;
  type?: string;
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
  if (f.lieu) where.push(`d.localisation ILIKE ${p(`%${f.lieu}%`)}`);
  const statut = f.statut || "ouverte";
  if (statut !== "toutes") where.push(`d.statut = ${p(statut)}`);
  const lim = p(limit);
  return sql<Demande>(
    `SELECT ${DEMANDE_PUBLIC_COLS} FROM demandes d
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY d.created_at DESC LIMIT ${lim}`,
    params,
  );
}

export async function getDemande(id: number) {
  const rows = await sql<Demande>(
    `SELECT ${DEMANDE_PUBLIC_COLS} FROM demandes d WHERE d.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function getDemandePrivee(id: number) {
  const rows = await sql<DemandePrivee>(
    `SELECT ${DEMANDE_PUBLIC_COLS}, d.email, d.telephone, d.token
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

export type ActeurFilters = { q?: string; profil?: string; categorie?: string; lieu?: string };

export async function listActeurs(f: ActeurFilters = {}, limit = 90) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (f.q) {
    params.push(`%${f.q}%`);
    where.push(
      `(a.nom ILIKE $${params.length} OR a.entreprise ILIKE $${params.length} OR a.description ILIKE $${params.length})`,
    );
  }
  if (f.profil) {
    params.push(f.profil);
    where.push(`a.profil = $${params.length}`);
  }
  if (f.categorie) {
    params.push(f.categorie);
    where.push(`$${params.length} = ANY(a.categories)`);
  }
  if (f.lieu) {
    params.push(`%${f.lieu}%`);
    where.push(`a.localisation ILIKE $${params.length}`);
  }
  params.push(limit);
  return sql<Acteur>(
    `SELECT * FROM acteurs a ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY a.created_at DESC LIMIT $${params.length}`,
    params,
  );
}

export async function getStats() {
  const rows = await sql<{
    demandes_ouvertes: number;
    propositions: number;
    acteurs: number;
    pourvues: number;
  }>(`SELECT
      (SELECT count(*)::int FROM demandes WHERE statut = 'ouverte') AS demandes_ouvertes,
      (SELECT count(*)::int FROM propositions) AS propositions,
      (SELECT count(*)::int FROM acteurs) AS acteurs,
      (SELECT count(*)::int FROM demandes WHERE statut = 'pourvue') AS pourvues`);
  return rows[0];
}
