# Annuaire-Agri

Plateforme B2B qui centralise les besoins du monde agricole : les professionnels publient leurs
demandes, les autres y répondent avec des propositions, et un annuaire recense les acteurs
(agriculteurs, coopératives, fournisseurs, transporteurs, prestataires…).

## Fonctionnalités

- **Demandes** (`/demandes`) : publication sans inscription, catégories, type (achat, vente,
  location, prestation, partenariat), quantité, budget, localisation, date limite. Recherche et filtres.
- **Propositions** : n'importe quel professionnel peut répondre à une demande ouverte.
- **Espace privé du demandeur** (`/demandes/:id/gerer?t=…`) : lien secret donné à la publication ;
  on y voit les propositions et leurs coordonnées, et on marque la demande comme pourvue, fermée ou rouverte.
  Les coordonnées du demandeur ne sont jamais affichées publiquement.
- **Annuaire** (`/annuaire`) : fiches publiques des structures, filtres par profil, domaine et lieu.

## Stack

Next.js 16 (App Router, Cache Components), Tailwind CSS 4, PostgreSQL (`pg`), Zod.
Les tables sont créées automatiquement au premier accès (`src/lib/db.ts`).

## Développement local

```bash
npm install
echo "DATABASE_URL=postgres://user:pass@localhost:5432/annuaire" > .env.local
npm run dev
```

## Déploiement

Hébergé sur Vercel. La base de données est une Postgres Neon connectée via
*Vercel → Storage*, qui fournit automatiquement `DATABASE_URL`.
