"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sql, isDbConfigured } from "@/lib/db";
import { CATEGORIES, PAYS, PROFILS, RAISONS_SIGNALEMENT, TYPES_DEMANDE } from "@/lib/constants";
import { emailConfigured, sendEmail } from "@/lib/email";
import {
  ADMIN_COOKIE,
  checkAdminPassword,
  clientKey,
  hashEmail,
  hashToken,
  makeAdminSession,
  newToken,
  rateLimit,
  tokenMatches,
  verifyAdminSession,
} from "@/lib/security";
import { SITE } from "@/lib/site";

/*
 * Chaque fonction exportée ici est un point d'entrée public (Server Action) :
 * elle valide toutes ses entrées et vérifie elle-même les droits (jeton privé
 * ou session administrateur), sans jamais se fier à l'interface.
 */

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
  /** Valeurs soumises, renvoyées pour que le formulaire les conserve après une erreur. */
  values?: Record<string, string | string[]>;
};

const values = <T extends { value: string }>(list: readonly T[]) =>
  list.map((x) => x.value) as [string, ...string[]];

const optional = z
  .string()
  .trim()
  .max(200)
  .transform((v) => (v === "" ? null : v));

const telephone = z
  .string()
  .trim()
  .max(30)
  .regex(/^[+0-9 ().-]*$/, "Numéro invalide (chiffres, espaces et + uniquement)")
  .transform((v) => (v === "" ? null : v));

const email = z.string().trim().toLowerCase().email("Adresse email invalide").max(200);
const pays = z.enum(values(PAYS), { message: "Choisissez un pays" });

const today = () => new Date().toISOString().slice(0, 10);

const demandeSchema = z.object({
  titre: z.string().trim().min(5, "5 caractères minimum").max(120),
  description: z.string().trim().min(20, "Décrivez votre besoin (20 caractères minimum)").max(4000),
  categorie: z.enum(values(CATEGORIES), { message: "Choisissez une catégorie" }),
  type: z.enum(values(TYPES_DEMANDE), { message: "Choisissez un type" }),
  quantite: optional,
  budget: optional,
  pays,
  localisation: z.string().trim().min(2, "Indiquez une ville ou une région").max(120),
  date_limite: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Date invalide")
    .refine((v) => v === null || v >= today(), "La date limite doit être aujourd'hui ou plus tard"),
  contact_nom: z.string().trim().min(2, "Indiquez votre nom").max(120),
  entreprise: optional,
  email,
  telephone,
});

const propositionSchema = z.object({
  nom: z.string().trim().min(2, "Indiquez votre nom").max(120),
  entreprise: optional,
  email,
  telephone,
  message: z.string().trim().min(10, "Décrivez votre proposition (10 caractères minimum)").max(4000),
  prix: optional,
});

const acteurSchema = z.object({
  nom: z.string().trim().min(2, "Indiquez votre nom").max(120),
  entreprise: z.string().trim().min(2, "Indiquez le nom de la structure").max(160),
  profil: z.enum(values(PROFILS), { message: "Choisissez un profil" }),
  categories: z
    .array(z.enum(values(CATEGORIES)))
    .min(1, "Choisissez au moins un domaine")
    .max(CATEGORIES.length),
  pays,
  localisation: z.string().trim().min(2, "Indiquez une ville ou une région").max(120),
  description: z.string().trim().min(20, "Présentez votre activité (20 caractères minimum)").max(3000),
  email,
  telephone,
  site_web: z
    .string()
    .trim()
    .max(200)
    .transform((v) => (v === "" ? null : /^https?:\/\//i.test(v) ? v : `https://${v}`))
    .refine((v) => {
      if (v === null) return true;
      try {
        const u = new URL(v);
        return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
      } catch {
        return false;
      }
    }, "Adresse web invalide"),
});

/* ---------- Utilitaires ---------- */

function fields(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "").slice(0, 5000)]));
}

function parseId(v: unknown) {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n < 2_147_483_647 ? n : null;
}

// Champ caché que seuls les robots remplissent.
const isBot = (formData: FormData) => String(formData.get("site_entreprise") ?? "") !== "";
const consented = (formData: FormData) => formData.get("consentement") === "on";

const noDb: FormState = {
  message: "Le service est momentanément indisponible (base de données non connectée).",
};
const tooMany: FormState = {
  message: "Trop de tentatives en peu de temps. Merci de réessayer un peu plus tard.",
};
const needConsent = {
  consentement: ["Vous devez accepter les conditions d'utilisation et la politique de confidentialité."],
};

function invalid(error: z.ZodError, raw: FormState["values"]): FormState {
  return { errors: z.flattenError(error).fieldErrors, message: "Vérifiez les champs indiqués.", values: raw };
}

const demandeLink = (id: number, token: string) => `${SITE.url}/demandes/${id}/gerer?t=${token}`;
const acteurLink = (id: number, token: string) => `${SITE.url}/annuaire/${id}/gerer?t=${token}`;

/* ---------- Demandes ---------- */

export async function createDemande(_: FormState, formData: FormData): Promise<FormState> {
  if (!isDbConfigured) return noDb;
  if (isBot(formData)) return { message: "Envoi refusé." };
  const raw = fields(formData, Object.keys(demandeSchema.shape));
  const parsed = demandeSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  if (!consented(formData)) return { errors: needConsent, message: "Vérifiez les champs indiqués.", values: raw };
  if (!(await rateLimit("demande", await clientKey(), 5, 60))) return { ...tooMany, values: raw };

  const d = parsed.data;
  const token = newToken();
  const rows = await sql<{ id: number }>(
    `INSERT INTO demandes
       (titre, description, categorie, type, quantite, budget, pays, localisation,
        date_limite, contact_nom, entreprise, email, telephone, token_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
    [d.titre, d.description, d.categorie, d.type, d.quantite, d.budget, d.pays, d.localisation,
     d.date_limite, d.contact_nom, d.entreprise, d.email, d.telephone, hashToken(token)],
  );
  const id = rows[0].id;
  await sendEmail({
    to: d.email,
    subject: `Votre demande est publiée : ${d.titre}`,
    paragraphs: [
      `Bonjour ${d.contact_nom},`,
      `Votre demande « ${d.titre} » est en ligne sur ${SITE.name}.`,
      "Le lien ci-dessous est votre accès privé : il permet de voir les propositions reçues, de modifier, clôturer ou supprimer votre demande. Gardez-le pour vous.",
    ],
    link: { href: demandeLink(id, token), label: "Gérer ma demande" },
  });
  redirect(`/demandes/${id}/gerer?t=${token}&nouvelle=1`);
}

async function ownDemande(id: number, token: string) {
  const rows = await sql<{ token_hash: string }>(`SELECT token_hash FROM demandes WHERE id = $1`, [id]);
  return Boolean(rows[0] && tokenMatches(token, rows[0].token_hash));
}

export async function updateDemande(
  demandeId: number,
  token: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = parseId(demandeId);
  if (!id || typeof token !== "string" || !(await ownDemande(id, token))) {
    return { message: "Accès refusé." };
  }
  const raw = fields(formData, Object.keys(demandeSchema.shape));
  const parsed = demandeSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const d = parsed.data;
  await sql(
    `UPDATE demandes SET titre=$1, description=$2, categorie=$3, type=$4, quantite=$5, budget=$6,
       pays=$7, localisation=$8, date_limite=$9, contact_nom=$10, entreprise=$11, email=$12,
       telephone=$13, updated_at=now()
     WHERE id=$14`,
    [d.titre, d.description, d.categorie, d.type, d.quantite, d.budget, d.pays, d.localisation,
     d.date_limite, d.contact_nom, d.entreprise, d.email, d.telephone, id],
  );
  redirect(`/demandes/${id}/gerer?t=${token}&maj=1`);
}

export async function setStatutDemande(demandeId: number, token: string, formData: FormData) {
  const id = parseId(demandeId);
  const statut = String(formData.get("statut"));
  if (!id || typeof token !== "string" || !["ouverte", "pourvue", "fermee"].includes(statut)) return;
  if (!(await ownDemande(id, token))) return;
  // Rouvrir une demande expirée retire sa date limite dépassée.
  await sql(
    `UPDATE demandes SET statut = $1, updated_at = now(),
       date_limite = CASE WHEN $1 = 'ouverte' AND date_limite < current_date THEN NULL ELSE date_limite END
     WHERE id = $2`,
    [statut, id],
  );
  redirect(`/demandes/${id}/gerer?t=${token}`);
}

export async function deleteDemande(demandeId: number, token: string, formData: FormData) {
  const id = parseId(demandeId);
  if (!id || typeof token !== "string" || formData.get("confirmer") !== "on") return;
  if (!(await ownDemande(id, token))) return;
  await sql(`DELETE FROM demandes WHERE id = $1`, [id]);
  redirect("/demandes?supprimee=1");
}

/* ---------- Propositions ---------- */

export async function createProposition(
  demandeId: number,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isDbConfigured) return noDb;
  const id = parseId(demandeId);
  if (!id) return { message: "Demande introuvable." };
  if (isBot(formData)) return { message: "Envoi refusé." };
  const raw = fields(formData, Object.keys(propositionSchema.shape));
  const parsed = propositionSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  if (!consented(formData)) return { errors: needConsent, message: "Vérifiez les champs indiqués.", values: raw };
  const ip = await clientKey();
  if (!(await rateLimit("proposition", ip, 15, 60)) || !(await rateLimit(`proposition:${id}`, ip, 2, 24 * 60))) {
    return { ...tooMany, values: raw };
  }

  const rows = await sql<{ titre: string; email: string; contact_nom: string; ouverte: boolean }>(
    `SELECT titre, email, contact_nom,
       (statut = 'ouverte' AND (date_limite IS NULL OR date_limite >= current_date)) AS ouverte
     FROM demandes WHERE id = $1`,
    [id],
  );
  const d = rows[0];
  if (!d) return { message: "Cette demande n'existe plus." };
  if (!d.ouverte) return { message: "Cette demande n'accepte plus de propositions." };
  const p = parsed.data;
  await sql(
    `INSERT INTO propositions (demande_id, nom, entreprise, email, telephone, message, prix)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [id, p.nom, p.entreprise, p.email, p.telephone, p.message, p.prix],
  );
  await sendEmail({
    to: d.email,
    subject: `Nouvelle proposition pour « ${d.titre} »`,
    paragraphs: [
      `Bonjour ${d.contact_nom},`,
      `Vous avez reçu une proposition pour votre demande « ${d.titre} ».`,
      `De : ${p.nom}${p.entreprise ? ` (${p.entreprise})` : ""}`,
      ...(p.prix ? [`Prix / conditions : ${p.prix}`] : []),
      `Message : ${p.message}`,
      `Contact : ${p.email}${p.telephone ? ` · ${p.telephone}` : ""}`,
      "Retrouvez toutes vos propositions depuis le lien privé reçu lors de la publication. Lien perdu ? Utilisez « Retrouver mes accès » sur le site.",
    ],
    link: { href: `${SITE.url}/acces`, label: "Retrouver mes accès" },
  });
  return {
    ok: true,
    message: "Proposition envoyée ! Le demandeur la verra et vous contactera directement.",
  };
}

/* ---------- Annuaire ---------- */

function acteurRaw(formData: FormData) {
  return {
    ...fields(formData, ["nom", "entreprise", "profil", "pays", "localisation", "description", "email", "telephone", "site_web"]),
    categories: formData.getAll("categories").map(String).slice(0, 20),
  };
}

export async function createActeur(_: FormState, formData: FormData): Promise<FormState> {
  if (!isDbConfigured) return noDb;
  if (isBot(formData)) return { message: "Envoi refusé." };
  const raw = acteurRaw(formData);
  const parsed = acteurSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  if (!consented(formData)) return { errors: needConsent, message: "Vérifiez les champs indiqués.", values: raw };
  if (!(await rateLimit("acteur", await clientKey(), 3, 60))) return { ...tooMany, values: raw };

  const a = parsed.data;
  const token = newToken();
  const rows = await sql<{ id: number }>(
    `INSERT INTO acteurs (nom, entreprise, profil, categories, pays, localisation, description, email, telephone, site_web, token_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
    [a.nom, a.entreprise, a.profil, a.categories, a.pays, a.localisation, a.description, a.email, a.telephone, a.site_web, hashToken(token)],
  );
  const id = rows[0].id;
  await sendEmail({
    to: a.email,
    subject: `Votre fiche ${a.entreprise} est en ligne`,
    paragraphs: [
      `Bonjour ${a.nom},`,
      `La fiche de « ${a.entreprise} » est maintenant visible dans l'annuaire ${SITE.name}.`,
      "Le lien ci-dessous est votre accès privé pour la modifier ou la supprimer. Gardez-le pour vous.",
    ],
    link: { href: acteurLink(id, token), label: "Gérer ma fiche" },
  });
  redirect(`/annuaire/${id}/gerer?t=${token}&nouveau=1`);
}

async function ownActeur(id: number, token: string) {
  const rows = await sql<{ token_hash: string }>(`SELECT token_hash FROM acteurs WHERE id = $1`, [id]);
  return Boolean(rows[0] && tokenMatches(token, rows[0].token_hash));
}

export async function updateActeur(
  acteurId: number,
  token: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = parseId(acteurId);
  if (!id || typeof token !== "string" || !(await ownActeur(id, token))) return { message: "Accès refusé." };
  const raw = acteurRaw(formData);
  const parsed = acteurSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  const a = parsed.data;
  await sql(
    `UPDATE acteurs SET nom=$1, entreprise=$2, profil=$3, categories=$4, pays=$5, localisation=$6,
       description=$7, email=$8, telephone=$9, site_web=$10, updated_at=now() WHERE id=$11`,
    [a.nom, a.entreprise, a.profil, a.categories, a.pays, a.localisation, a.description, a.email, a.telephone, a.site_web, id],
  );
  redirect(`/annuaire/${id}/gerer?t=${token}&maj=1`);
}

export async function deleteActeur(acteurId: number, token: string, formData: FormData) {
  const id = parseId(acteurId);
  if (!id || typeof token !== "string" || formData.get("confirmer") !== "on") return;
  if (!(await ownActeur(id, token))) return;
  await sql(`DELETE FROM acteurs WHERE id = $1`, [id]);
  redirect("/annuaire?supprime=1");
}

/** Révèle les coordonnées d'une fiche, avec limitation pour freiner l'aspiration par des robots. */
export async function revealContact(
  acteurId: number,
): Promise<{ email?: string; telephone?: string | null; error?: string }> {
  const id = parseId(acteurId);
  if (!id || !isDbConfigured) return { error: "Fiche introuvable." };
  if (!(await rateLimit("reveal", await clientKey(), 30, 60))) {
    return { error: "Limite atteinte. Réessayez dans une heure." };
  }
  const rows = await sql<{ email: string; telephone: string | null }>(
    `SELECT email, telephone FROM acteurs WHERE id = $1`,
    [id],
  );
  return rows[0] ?? { error: "Fiche introuvable." };
}

/* ---------- Signalements ---------- */

const signalementSchema = z.object({
  cible_type: z.enum(["demande", "acteur"]),
  cible_id: z.coerce.number().int().positive().max(2_147_483_646),
  raison: z.enum(values(RAISONS_SIGNALEMENT), { message: "Choisissez un motif" }),
  details: z.string().trim().max(2000).transform((v) => (v === "" ? null : v)),
  email: z
    .string()
    .trim()
    .max(200)
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || z.string().email().safeParse(v).success, "Adresse email invalide"),
});

export async function createSignalement(_: FormState, formData: FormData): Promise<FormState> {
  if (!isDbConfigured) return noDb;
  if (isBot(formData)) return { message: "Envoi refusé." };
  const raw = fields(formData, ["cible_type", "cible_id", "raison", "details", "email"]);
  const parsed = signalementSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, raw);
  if (!(await rateLimit("signalement", await clientKey(), 10, 60))) return { ...tooMany, values: raw };
  const s = parsed.data;
  const table = s.cible_type === "demande" ? "demandes" : "acteurs";
  const exists = await sql(`SELECT 1 FROM ${table} WHERE id = $1`, [s.cible_id]);
  if (!exists.length) return { message: "Ce contenu n'existe plus." };
  await sql(
    `INSERT INTO signalements (cible_type, cible_id, raison, details, email) VALUES ($1,$2,$3,$4,$5)`,
    [s.cible_type, s.cible_id, s.raison, s.details, s.email],
  );
  return { ok: true, message: "Merci, votre signalement a été transmis à l'équipe de modération." };
}

/* ---------- Récupération des accès perdus ---------- */

export async function recoverAccess(_: FormState, formData: FormData): Promise<FormState> {
  if (!isDbConfigured) return noDb;
  if (!emailConfigured) {
    return { message: `L'envoi d'emails n'est pas encore activé. Écrivez-nous : ${SITE.editeur.email}` };
  }
  if (isBot(formData)) return { message: "Envoi refusé." };
  const parsed = email.safeParse(String(formData.get("email") ?? ""));
  if (!parsed.success) return { errors: { email: ["Adresse email invalide"] } };
  const addr = parsed.data;
  if (
    !(await rateLimit("recover", await clientKey(), 5, 60)) ||
    !(await rateLimit("recover-email", hashEmail(addr), 3, 60))
  ) {
    return tooMany;
  }
  // Réponse identique que l'adresse existe ou non (pas de fuite d'information).
  const generic: FormState = {
    ok: true,
    message: "Si des demandes ou une fiche sont liées à cette adresse, vous allez recevoir un email avec vos liens d'accès.",
  };

  const demandes = await sql<{ id: number; titre: string }>(
    `SELECT id, titre FROM demandes WHERE lower(email) = $1 ORDER BY created_at DESC LIMIT 20`,
    [addr],
  );
  const acteurs = await sql<{ id: number; entreprise: string }>(
    `SELECT id, entreprise FROM acteurs WHERE lower(email) = $1 LIMIT 5`,
    [addr],
  );
  if (!demandes.length && !acteurs.length) return generic;

  // Les jetons ne sont stockés que hachés : on en génère de nouveaux (les anciens liens expirent).
  const lines: string[] = [];
  for (const d of demandes) {
    const t = newToken();
    await sql(`UPDATE demandes SET token_hash = $1 WHERE id = $2`, [hashToken(t), d.id]);
    lines.push(`Demande « ${d.titre} » : ${demandeLink(d.id, t)}`);
  }
  for (const a of acteurs) {
    const t = newToken();
    await sql(`UPDATE acteurs SET token_hash = $1 WHERE id = $2`, [hashToken(t), a.id]);
    lines.push(`Fiche « ${a.entreprise} » : ${acteurLink(a.id, t)}`);
  }
  await sendEmail({
    to: addr,
    subject: `Vos accès ${SITE.name}`,
    paragraphs: [
      "Bonjour,",
      "Voici vos liens d'accès privés. Les anciens liens ne fonctionnent plus.",
      ...lines,
      "Si vous n'êtes pas à l'origine de cette demande, ignorez cet email : vos contenus restent protégés.",
    ],
  });
  return generic;
}

/* ---------- Administration ---------- */

async function requireAdmin() {
  const store = await cookies();
  if (!verifyAdminSession(store.get(ADMIN_COOKIE)?.value)) redirect("/admin/connexion");
}

export async function adminLogin(_: FormState, formData: FormData): Promise<FormState> {
  if (!isDbConfigured) return noDb;
  if (!(await rateLimit("admin-login", await clientKey(), 5, 15))) return tooMany;
  const pwd = String(formData.get("password") ?? "").slice(0, 200);
  if (!checkAdminPassword(pwd)) return { message: "Mot de passe incorrect." };
  const session = makeAdminSession();
  (await cookies()).set(ADMIN_COOKIE, session.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: session.maxAge,
  });
  redirect("/admin");
}

export async function adminLogout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/connexion");
}

export async function adminDelete(formData: FormData) {
  await requireAdmin();
  const type = String(formData.get("type"));
  const id = parseId(formData.get("id"));
  const tables: Record<string, string> = { demande: "demandes", acteur: "acteurs", proposition: "propositions" };
  if (!id || !tables[type]) return;
  await sql(`DELETE FROM ${tables[type]} WHERE id = $1`, [id]);
  if (type !== "proposition") {
    await sql(`UPDATE signalements SET traite = true WHERE cible_type = $1 AND cible_id = $2`, [type, id]);
  }
  redirect("/admin?ok=1");
}

export async function adminResolve(formData: FormData) {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  if (!id) return;
  await sql(`UPDATE signalements SET traite = true WHERE id = $1`, [id]);
  redirect("/admin");
}
