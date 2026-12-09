export const CATEGORIES = [
  { value: "semences", label: "Semences & plants", emoji: "🌱" },
  { value: "intrants", label: "Engrais & phytosanitaires", emoji: "🧪" },
  { value: "materiel", label: "Matériel & machines", emoji: "🚜" },
  { value: "main-oeuvre", label: "Main-d'œuvre & saisonniers", emoji: "👩‍🌾" },
  { value: "transport", label: "Transport & logistique", emoji: "🚚" },
  { value: "stockage", label: "Stockage & conditionnement", emoji: "🏚️" },
  { value: "productions", label: "Récoltes & productions", emoji: "🌾" },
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
  { value: "cooperative", label: "Coopérative / Groupement" },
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
