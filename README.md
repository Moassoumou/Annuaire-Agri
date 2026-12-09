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

- **Cameroun, Afrique & Europe** : pays sur chaque demande et chaque fiche (Cameroun par défaut), filtres par pays,
  liens WhatsApp, exemples en FCFA.
- **Gestion autonome** : modification, clôture et suppression des demandes et des fiches depuis un lien privé ;
  « Retrouver mes accès » par email.
- **Modération** : bouton « Signaler » sur chaque contenu, espace `/admin` protégé par mot de passe.
- **Pages légales** : mentions légales, CGU, politique de confidentialité (loi camerounaise n° 2024/017, RGPD).

## Sécurité

- Requêtes SQL paramétrées uniquement ; validation stricte de toutes les entrées (Zod) côté serveur.
- Liens privés : jeton aléatoire de 192 bits, stocké uniquement haché (SHA-256), comparaison à temps constant.
- Limitation de débit en base (publication, propositions, affichage des coordonnées, connexion admin…),
  avec IP pseudonymisées (HMAC) ; champ piège anti-robots.
- Coordonnées de l'annuaire révélées uniquement sur clic (anti-aspiration) ; celles des demandeurs jamais publiques.
- Session admin : cookie signé HMAC, `HttpOnly`, `SameSite=Strict`, `Secure`, expiration 8 h.
- En-têtes : CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` (`no-referrer` sur les pages privées).
- Connexion TLS vérifiée vers la base ; purge automatique des données anciennes.

## Configuration

Voir `.env.example`. Les variables se définissent dans Vercel → Settings → Environment Variables
(redéployer après modification).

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
