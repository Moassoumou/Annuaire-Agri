"use server";

import { randomBytes, timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sql, isDbConfigured } from "@/lib/db";
import { CATEGORIES, PROFILS, TYPES_DEMANDE } from "@/lib/constants";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
  /** Submitted values, sent back so the form keeps them after an error. */
  values?: Record<string, string | string[]>;
};

const values = <T extends { value: string }>(list: readonly T[]) =>
  list.map((x) => x.value) as [string, ...string[]];

const optional = z
  .string()
  .trim()
  .max(200)
  .transform((v) => (v === "" ? null : v))
  .nullable();

const telephone = z
  .string()
  .trim()
  .max(30)
  .regex(/^[+0-9 ().-]*$/, "Numéro invalide")
  .transform((v) => (v === "" ? null : v));

const email = z.string().trim().email("Adresse email invalide").max(200);

const demandeSchema = z.object({
  titre: z.string().trim().min(5, "5 caractères minimum").max(120),
  description: z.string().trim().min(20, "Décrivez votre besoin (20 caractères minimum)").max(4000),
  categorie: z.enum(values(CATEGORIES), { message: "Choisissez une catégorie" }),
  type: z.enum(values(TYPES_DEMANDE), { message: "Choisissez un type" }),
  quantite: optional,
  budget: optional,
  localisation: z.string().trim().min(2, "Indiquez une localisation").max(120),
  date_limite: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Date invalide"),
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
  categories: z.array(z.enum(values(CATEGORIES))).min(1, "Choisissez au moins un domaine"),
  localisation: z.string().trim().min(2, "Indiquez une localisation").max(120),
  description: z.string().trim().min(20, "Présentez votre activité (20 caractères minimum)").max(3000),
  email,
  telephone,
  site_web: z
    .string()
    .trim()
    .max(200)
    .transform((v) => (v === "" ? null : /^https?:\/\//.test(v) ? v : `https://${v}`))
    .refine((v) => v === null || z.string().url().safeParse(v).success, "Adresse web invalide"),
});

function fields(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "")]));
}

// Hidden field that humans never fill: a cheap guard against spam bots.
function isBot(formData: FormData) {
  return String(formData.get("site_entreprise") ?? "") !== "";
}

const noDb: FormState = {
  message:
    "La base de données n'est pas encore connectée. Ajoutez une base Postgres (Neon) au projet Vercel.",
};

export async function createDemande(_: FormState, formData: FormData): Promise<FormState> {
  if (!isDbConfigured) return noDb;
  if (isBot(formData)) return { message: "Envoi refusé." };
  const raw = fields(formData, Object.keys(demandeSchema.shape));
  const parsed = demandeSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vérifiez les champs indiqués.", values: raw };
  }
  const d = parsed.data;
  const token = randomBytes(24).toString("base64url");
  const rows = await sql<{ id: number }>(
    `INSERT INTO demandes
       (titre, description, categorie, type, quantite, budget, localisation,
        date_limite, contact_nom, entreprise, email, telephone, token)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
    [d.titre, d.description, d.categorie, d.type, d.quantite, d.budget, d.localisation,
     d.date_limite, d.contact_nom, d.entreprise, d.email, d.telephone, token],
  );
  redirect(`/demandes/${rows[0].id}/gerer?t=${token}&nouvelle=1`);
}

export async function createProposition(
  demandeId: number,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isDbConfigured) return noDb;
  if (isBot(formData)) return { message: "Envoi refusé." };
  const raw = fields(formData, Object.keys(propositionSchema.shape));
  const parsed = propositionSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vérifiez les champs indiqués.", values: raw };
  }
  const open = await sql<{ statut: string }>(`SELECT statut FROM demandes WHERE id = $1`, [demandeId]);
  if (!open[0]) return { message: "Cette demande n'existe plus." };
  if (open[0].statut !== "ouverte") return { message: "Cette demande n'accepte plus de propositions." };
  const p = parsed.data;
  await sql(
    `INSERT INTO propositions (demande_id, nom, entreprise, email, telephone, message, prix)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [demandeId, p.nom, p.entreprise, p.email, p.telephone, p.message, p.prix],
  );
  return {
    ok: true,
    message: "Proposition envoyée ! Le demandeur la verra et vous contactera directement.",
  };
}

export async function createActeur(_: FormState, formData: FormData): Promise<FormState> {
  if (!isDbConfigured) return noDb;
  if (isBot(formData)) return { message: "Envoi refusé." };
  const raw = {
    ...fields(formData, ["nom", "entreprise", "profil", "localisation", "description", "email", "telephone", "site_web"]),
    categories: formData.getAll("categories").map(String),
  };
  const parsed = acteurSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vérifiez les champs indiqués.", values: raw };
  }
  const a = parsed.data;
  await sql(
    `INSERT INTO acteurs (nom, entreprise, profil, categories, localisation, description, email, telephone, site_web)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [a.nom, a.entreprise, a.profil, a.categories, a.localisation, a.description, a.email, a.telephone, a.site_web],
  );
  redirect("/annuaire?inscrit=1");
}

function sameToken(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function setStatutDemande(demandeId: number, token: string, formData: FormData) {
  const statut = String(formData.get("statut"));
  if (!["ouverte", "pourvue", "fermee"].includes(statut)) return;
  const rows = await sql<{ token: string }>(`SELECT token FROM demandes WHERE id = $1`, [demandeId]);
  if (!rows[0] || !sameToken(rows[0].token, token)) return;
  await sql(`UPDATE demandes SET statut = $1 WHERE id = $2`, [statut, demandeId]);
  redirect(`/demandes/${demandeId}/gerer?t=${token}`);
}
