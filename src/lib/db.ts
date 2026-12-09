import "server-only";
import { Pool } from "pg";
import { connection } from "next/server";

const connectionString =
  process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? undefined;

export const isDbConfigured = Boolean(connectionString);

declare global {
  var __agriPool: Pool | undefined;
  var __agriSchemaReady: Promise<void> | undefined;
}

function getPool(): Pool {
  if (!connectionString) {
    throw new DbNotConfiguredError();
  }
  if (!globalThis.__agriPool) {
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString);
    globalThis.__agriPool = new Pool({
      connectionString,
      // Connexion chiffrée avec vérification du certificat (sauf base locale).
      ssl: local ? undefined : { rejectUnauthorized: true },
      max: 5,
      statement_timeout: 10_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalThis.__agriPool;
}

export class DbNotConfiguredError extends Error {
  constructor() {
    super("Base de données non configurée (DATABASE_URL manquante).");
  }
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS demandes (
  id SERIAL PRIMARY KEY,
  titre TEXT NOT NULL,
  description TEXT NOT NULL,
  categorie TEXT NOT NULL,
  type TEXT NOT NULL,
  quantite TEXT,
  budget TEXT,
  pays TEXT NOT NULL DEFAULT 'CM',
  localisation TEXT NOT NULL,
  date_limite DATE,
  contact_nom TEXT NOT NULL,
  entreprise TEXT,
  email TEXT NOT NULL,
  telephone TEXT,
  statut TEXT NOT NULL DEFAULT 'ouverte',
  token_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS demandes_created_idx ON demandes (created_at DESC);
CREATE INDEX IF NOT EXISTS demandes_email_idx ON demandes (lower(email));

CREATE TABLE IF NOT EXISTS propositions (
  id SERIAL PRIMARY KEY,
  demande_id INTEGER NOT NULL REFERENCES demandes(id) ON DELETE CASCADE,
  nom TEXT NOT NULL,
  entreprise TEXT,
  email TEXT NOT NULL,
  telephone TEXT,
  message TEXT NOT NULL,
  prix TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS propositions_demande_idx ON propositions (demande_id);

CREATE TABLE IF NOT EXISTS acteurs (
  id SERIAL PRIMARY KEY,
  nom TEXT NOT NULL,
  entreprise TEXT NOT NULL,
  profil TEXT NOT NULL,
  categories TEXT[] NOT NULL DEFAULT '{}',
  pays TEXT NOT NULL DEFAULT 'CM',
  localisation TEXT NOT NULL,
  description TEXT NOT NULL,
  email TEXT NOT NULL,
  telephone TEXT,
  site_web TEXT,
  token_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS acteurs_created_idx ON acteurs (created_at DESC);
CREATE INDEX IF NOT EXISTS acteurs_email_idx ON acteurs (lower(email));

CREATE TABLE IF NOT EXISTS signalements (
  id SERIAL PRIMARY KEY,
  cible_type TEXT NOT NULL,
  cible_id INTEGER NOT NULL,
  raison TEXT NOT NULL,
  details TEXT,
  email TEXT,
  traite BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS signalements_traite_idx ON signalements (traite, created_at DESC);

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);
`;

/**
 * Minimisation des données (RGPD / loi camerounaise 2024/017) : suppression
 * automatique des demandes clôturées ou expirées depuis plus de 12 mois, des
 * signalements traités anciens et des compteurs anti-abus expirés.
 */
const PURGE = `
DELETE FROM demandes
 WHERE (statut <> 'ouverte' AND updated_at < now() - interval '12 months')
    OR (date_limite IS NOT NULL AND date_limite < current_date - interval '12 months');
DELETE FROM signalements WHERE traite AND created_at < now() - interval '12 months';
DELETE FROM rate_limits WHERE expires_at < now();
`;

async function ensureSchema() {
  if (!globalThis.__agriSchemaReady) {
    globalThis.__agriSchemaReady = getPool()
      .query(SCHEMA)
      .then(() => getPool().query(PURGE))
      .then(() => undefined)
      .catch((err) => {
        globalThis.__agriSchemaReady = undefined;
        throw err;
      });
  }
  return globalThis.__agriSchemaReady;
}

/** Run a query at request time (never during prerendering). */
export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  await connection();
  await ensureSchema();
  const res = await getPool().query(text, params);
  return res.rows as T[];
}
