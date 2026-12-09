export const CATEGORIES = [
  { value: "semences", label: "Semences & plants", emoji: "🌱" },
  { value: "intrants", label: "Engrais & phytosanitaires", emoji: "🧪" },
  { value: "materiel", label: "Matériel & machines", emoji: "🚜" },
  { value: "main-oeuvre", label: "Main-d'œuvre & saisonniers", emoji: "👩‍🌾" },
  { value: "transport", label: "Transport & logistique", emoji: "🚚" },
  { value: "stockage", label: "Stockage & conditionnement", emoji: "🏚️" },
  { value: "productions", label: "Récoltes & productions (cacao, café, maïs…)", emoji: "🌾" },
  { value: "elevage", label: "Élevage & alimentation animale", emoji: "🐄" },
  { value: "foncier", label: "Terres & foncier", emoji: "🗺️" },
  { value: "services", label: "Conseil & services", emoji: "🤝" },
  { value: "autre", label: "Autre", emoji: "📦" },
] as const;

export const TYPES_DEMANDE = [
  { value: "achat", label: "Je cherche à acheter" },
  { value: "vente", label: "Je cherche un acheteur" },
  { value: "location", label: "Je cherche à louer" },
  { value: "service", label: "Je cherche un prestataire" },
  { value: "partenariat", label: "Je cherche un partenaire" },
] as const;

export const PROFILS = [
  { value: "agriculteur", label: "Agriculteur / Exploitation" },
  { value: "cooperative", label: "Coopérative / GIC / Groupement" },
  { value: "fournisseur", label: "Fournisseur d'intrants" },
  { value: "equipementier", label: "Matériel & équipement" },
  { value: "transporteur", label: "Transporteur / Logisticien" },
  { value: "acheteur", label: "Acheteur / Négociant / Transformateur" },
  { value: "prestataire", label: "Prestataire de services" },
  { value: "autre", label: "Autre" },
] as const;

export const STATUTS = {
  ouverte: { label: "Ouverte", className: "bg-emerald-100 text-emerald-800" },
  pourvue: { label: "Pourvue", className: "bg-sky-100 text-sky-800" },
  fermee: { label: "Fermée", className: "bg-stone-200 text-stone-700" },
  expiree: { label: "Expirée", className: "bg-amber-100 text-amber-800" },
} as const;

export type Statut = keyof typeof STATUTS;

const find = <T extends { value: string; label: string }>(
  list: readonly T[],
  v: string,
) => list.find((x) => x.value === v);

export const categorieLabel = (v: string) => find(CATEGORIES, v)?.label ?? v;
export const categorieEmoji = (v: string) =>
  CATEGORIES.find((c) => c.value === v)?.emoji ?? "📦";
export const typeLabel = (v: string) => find(TYPES_DEMANDE, v)?.label ?? v;
export const profilLabel = (v: string) => find(PROFILS, v)?.label ?? v;

/** Pays couverts : le Cameroun en premier, puis l'Afrique, puis l'Europe. */
export const PAYS = [
  { value: "CM", label: "Cameroun", flag: "🇨🇲", zone: "Afrique" },
  { value: "GA", label: "Gabon", flag: "🇬🇦", zone: "Afrique" },
  { value: "CG", label: "Congo", flag: "🇨🇬", zone: "Afrique" },
  { value: "CD", label: "RD Congo", flag: "🇨🇩", zone: "Afrique" },
  { value: "TD", label: "Tchad", flag: "🇹🇩", zone: "Afrique" },
  { value: "CF", label: "Centrafrique", flag: "🇨🇫", zone: "Afrique" },
  { value: "GQ", label: "Guinée équatoriale", flag: "🇬🇶", zone: "Afrique" },
  { value: "NG", label: "Nigeria", flag: "🇳🇬", zone: "Afrique" },
  { value: "CI", label: "Côte d'Ivoire", flag: "🇨🇮", zone: "Afrique" },
  { value: "SN", label: "Sénégal", flag: "🇸🇳", zone: "Afrique" },
  { value: "BJ", label: "Bénin", flag: "🇧🇯", zone: "Afrique" },
  { value: "TG", label: "Togo", flag: "🇹🇬", zone: "Afrique" },
  { value: "BF", label: "Burkina Faso", flag: "🇧🇫", zone: "Afrique" },
  { value: "ML", label: "Mali", flag: "🇲🇱", zone: "Afrique" },
  { value: "NE", label: "Niger", flag: "🇳🇪", zone: "Afrique" },
  { value: "GH", label: "Ghana", flag: "🇬🇭", zone: "Afrique" },
  { value: "GN", label: "Guinée", flag: "🇬🇳", zone: "Afrique" },
  { value: "MA", label: "Maroc", flag: "🇲🇦", zone: "Afrique" },
  { value: "TN", label: "Tunisie", flag: "🇹🇳", zone: "Afrique" },
  { value: "DZ", label: "Algérie", flag: "🇩🇿", zone: "Afrique" },
  { value: "KE", label: "Kenya", flag: "🇰🇪", zone: "Afrique" },
  { value: "RW", label: "Rwanda", flag: "🇷🇼", zone: "Afrique" },
  { value: "FR", label: "France", flag: "🇫🇷", zone: "Europe" },
  { value: "BE", label: "Belgique", flag: "🇧🇪", zone: "Europe" },
  { value: "CH", label: "Suisse", flag: "🇨🇭", zone: "Europe" },
  { value: "LU", label: "Luxembourg", flag: "🇱🇺", zone: "Europe" },
  { value: "DE", label: "Allemagne", flag: "🇩🇪", zone: "Europe" },
  { value: "IT", label: "Italie", flag: "🇮🇹", zone: "Europe" },
  { value: "ES", label: "Espagne", flag: "🇪🇸", zone: "Europe" },
  { value: "PT", label: "Portugal", flag: "🇵🇹", zone: "Europe" },
  { value: "NL", label: "Pays-Bas", flag: "🇳🇱", zone: "Europe" },
  { value: "GB", label: "Royaume-Uni", flag: "🇬🇧", zone: "Europe" },
  { value: "XX", label: "Autre pays", flag: "🌍", zone: "Autre" },
] as const;

export const paysLabel = (v: string) => {
  const p = PAYS.find((x) => x.value === v);
  return p ? `${p.flag} ${p.label}` : v;
};

export const RAISONS_SIGNALEMENT = [
  { value: "arnaque", label: "Arnaque ou fraude" },
  { value: "spam", label: "Spam ou publicité abusive" },
  { value: "illicite", label: "Produit ou contenu illicite" },
  { value: "faux", label: "Fausses informations / usurpation" },
  { value: "offensant", label: "Contenu offensant" },
  { value: "autre", label: "Autre" },
] as const;
