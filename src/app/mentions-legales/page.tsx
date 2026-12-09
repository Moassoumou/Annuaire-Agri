import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegales() {
  const e = SITE.editeur;
  return (
    <LegalPage title="Mentions légales">
      <p>
        Conformément à la loi n° 2010/021 du 21 décembre 2010 régissant le commerce électronique au Cameroun
        et, pour les utilisateurs situés dans l&apos;Union européenne, aux règles européennes applicables
        aux services en ligne, les informations suivantes sont portées à la connaissance des utilisateurs
        du site {SITE.name} ({SITE.url}).
      </p>
      <h2>Éditeur du site</h2>
      <ul>
        <li>Nom ou raison sociale : {e.nom}</li>
        <li>Forme juridique : {e.forme}</li>
        <li>Adresse : {e.adresse}</li>
        <li>Registre du commerce (RCCM) : {e.rccm}</li>
        <li>Numéro d&apos;identifiant unique (NIU) : {e.niu}</li>
        <li>Email : {e.email}</li>
        <li>Téléphone : {e.telephone}</li>
        <li>Directeur de la publication : {e.directeur}</li>
      </ul>
      <h2>Hébergement</h2>
      <ul>
        <li>Application : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com</li>
        <li>Base de données : Neon, Inc. (États-Unis), données stockées dans un centre de données situé dans l&apos;Union européenne</li>
      </ul>
      <h2>Rôle de la plateforme</h2>
      <p>
        {SITE.name} est une plateforme de mise en relation entre professionnels du secteur agricole. Elle
        héberge des contenus publiés par ses utilisateurs, n&apos;est pas partie aux transactions conclues
        entre eux et n&apos;encaisse aucun paiement pour leur compte. Les règles d&apos;utilisation sont
        décrites dans les <a href="/cgu">conditions générales d&apos;utilisation</a>.
      </p>
      <h2>Signaler un contenu</h2>
      <p>
        Tout contenu illicite peut être signalé via le lien « Signaler » présent sur chaque demande et chaque
        fiche, ou par email à {e.email}.
      </p>
      <h2>Données personnelles</h2>
      <p>Voir la <a href="/confidentialite">politique de confidentialité</a>.</p>
    </LegalPage>
  );
}
