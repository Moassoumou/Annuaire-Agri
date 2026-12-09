/**
 * Informations légales de l'éditeur. À renseigner dans les variables
 * d'environnement du projet Vercel (Settings → Environment Variables).
 */
const env = (k: string) => process.env[k]?.trim() || "";
const todo = (label: string) => `[${label} — à compléter]`;

export const SITE = {
  name: "Annuaire-Agri",
  url:
    env("SITE_URL") ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  editeur: {
    nom: env("EDITEUR_NOM") || todo("Nom ou raison sociale"),
    forme: env("EDITEUR_FORME") || todo("Forme juridique (Ets, SARL, SAS…)"),
    adresse: env("EDITEUR_ADRESSE") || todo("Adresse complète"),
    rccm: env("EDITEUR_RCCM") || todo("N° RCCM"),
    niu: env("EDITEUR_NIU") || todo("NIU"),
    email: env("EDITEUR_EMAIL") || todo("Email de contact"),
    telephone: env("EDITEUR_TELEPHONE") || todo("Téléphone"),
    directeur: env("DIRECTEUR_PUBLICATION") || todo("Directeur de la publication"),
  },
  /** Durée de conservation des demandes clôturées ou expirées (mois). */
  retentionMois: 12,
};

export const legalComplete = Boolean(
  env("EDITEUR_NOM") && env("EDITEUR_ADRESSE") && env("EDITEUR_EMAIL"),
);
