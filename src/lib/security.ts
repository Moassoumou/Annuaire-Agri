import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { sql } from "./db";

/** Secret aléatoire à donner au demandeur (une seule fois). */
export function newToken() {
  return randomBytes(24).toString("base64url");
}

/** Seul le hachage du jeton est stocké : une fuite de la base ne donne pas accès aux espaces privés. */
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function tokenMatches(token: string, storedHash: string) {
  return token.length > 0 && token.length < 200 && safeEqual(hashToken(token), storedHash);
}

function secret() {
  return (
    process.env.APP_SECRET ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    "dev-secret-only-for-local"
  );
}

/** Adresse IP du client, pseudonymisée (jamais stockée en clair). */
export async function clientKey() {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return createHmac("sha256", secret()).update(ip).digest("hex").slice(0, 32);
}

export function hashEmail(email: string) {
  return createHmac("sha256", secret()).update(email.toLowerCase()).digest("hex").slice(0, 32);
}

/**
 * Limitation de débit à fenêtre fixe, stockée en base (fonctionne même avec
 * plusieurs instances serverless). Renvoie true si la requête est autorisée.
 */
export async function rateLimit(action: string, id: string, max: number, windowMinutes: number) {
  const rows = await sql<{ count: number }>(
    `INSERT INTO rate_limits (key, count, expires_at)
     VALUES ($1, 1, now() + make_interval(mins => $2))
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN rate_limits.expires_at < now() THEN 1 ELSE rate_limits.count + 1 END,
       expires_at = CASE WHEN rate_limits.expires_at < now()
                         THEN now() + make_interval(mins => $2) ELSE rate_limits.expires_at END
     RETURNING count`,
    [`${action}:${id}`, windowMinutes],
  );
  // Nettoyage occasionnel des compteurs expirés (minimisation des données).
  if (Math.random() < 0.02) await sql(`DELETE FROM rate_limits WHERE expires_at < now()`);
  return rows[0].count <= max;
}

/* ---------- Session administrateur ---------- */

export const ADMIN_COOKIE = "agri_admin";
const ADMIN_TTL_MS = 8 * 60 * 60 * 1000;

function adminKey() {
  const pwd = process.env.ADMIN_PASSWORD;
  if (!pwd || pwd.length < 12) return null;
  // Changer le mot de passe invalide toutes les sessions existantes.
  return createHash("sha256").update(`admin-session:${secret()}:${pwd}`).digest();
}

export function adminConfigured() {
  return adminKey() !== null;
}

export function checkAdminPassword(input: string) {
  const pwd = process.env.ADMIN_PASSWORD;
  if (!pwd || pwd.length < 12) return false;
  return safeEqual(hashToken(input), hashToken(pwd));
}

export function makeAdminSession() {
  const key = adminKey();
  if (!key) throw new Error("ADMIN_PASSWORD non configuré");
  const exp = Date.now() + ADMIN_TTL_MS;
  const sig = createHmac("sha256", key).update(String(exp)).digest("base64url");
  return { value: `${exp}.${sig}`, maxAge: ADMIN_TTL_MS / 1000 };
}

export function verifyAdminSession(value: string | undefined) {
  const key = adminKey();
  if (!key || !value) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = createHmac("sha256", key).update(exp).digest("base64url");
  return safeEqual(sig, expected);
}
