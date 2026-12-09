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
    const local = /localhost|127\.0\.0\.1/.test(connectionString);
    globalThis.__agriPool = new Pool({
      connectionString,
      ssl: local ? undefined : { rejectUnauthorized: false },
      max: 5,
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
  localisation TEXT NOT NULL,
  date_limite DATE,
  contact_nom TEXT NOT NULL,
  entreprise TEXT,
  email TEXT NOT NULL,
  telephone TEXT,
  statut TEXT NOT NULL DEFAULT 'ouverte',
  token TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS demandes_created_idx ON demandes (created_at DESC);
CREATE INDEX IF NOT EXISTS demandes_categorie_idx ON demandes (categorie);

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
  localisation TEXT NOT NULL,
  description TEXT NOT NULL,
  email TEXT NOT NULL,
  telephone TEXT,
  site_web TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS acteurs_created_idx ON acteurs (created_at DESC);
`;

async function ensureSchema() {
  if (!globalThis.__agriSchemaReady) {
    globalThis.__agriSchemaReady = getPool()
      .query(SCHEMA)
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
