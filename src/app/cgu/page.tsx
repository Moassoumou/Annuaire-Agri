import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Conditions générales d'utilisation" };

export default function CGU() {
  const e = SITE.editeur;
  return (
    <LegalPage title="Conditions générales d'utilisation">
      <h2>1. Objet</h2>
      <p>
        Les présentes conditions encadrent l&apos;utilisation de {SITE.name}, plateforme de mise en relation
        entre professionnels du secteur agricole (agriculteurs, coopératives, fournisseurs, transporteurs,
        acheteurs, prestataires) éditée par {e.nom}. Publier un contenu vaut acceptation de ces conditions.
      </p>

      <h2>2. Accès au service</h2>
      <p>
        Le service est accessible gratuitement, sans création de compte. Il est réservé aux professionnels
        majeurs agissant dans le cadre de leur activité. Chaque demande et chaque fiche est gérée par un lien
        privé envoyé à son auteur : ce lien doit rester confidentiel, car toute personne qui le détient peut
        modifier ou supprimer le contenu correspondant.
      </p>

      <h2>3. Rôle de {SITE.name}</h2>
      <p>
        {SITE.name} est un intermédiaire technique qui héberge les contenus de ses utilisateurs. La plateforme
        n&apos;est pas partie aux échanges ni aux contrats conclus entre utilisateurs, n&apos;encaisse aucun
        paiement pour leur compte et ne garantit ni la qualité des produits et services proposés, ni la
        solvabilité, l&apos;identité ou le sérieux des utilisateurs. Chaque utilisateur reste seul responsable
        des vérifications à mener avant de contracter.
      </p>

      <h2>4. Règles de publication</h2>
      <p>L&apos;utilisateur s&apos;engage à publier des informations exactes et à jour. Sont notamment interdits :</p>
      <ul>
        <li>les produits ou services illicites, dont les produits phytosanitaires non homologués ou interdits, les espèces protégées et les produits de contrebande ;</li>
        <li>les annonces trompeuses, fictives ou destinées à escroquer (faux stocks, demandes d&apos;avance de frais…) ;</li>
        <li>l&apos;usurpation de l&apos;identité d&apos;une personne ou d&apos;une entreprise ;</li>
        <li>le spam, la publicité sans rapport avec une demande et la collecte des coordonnées des autres utilisateurs à des fins de prospection de masse ;</li>
        <li>les contenus injurieux, discriminatoires ou portant atteinte aux droits de tiers ;</li>
        <li>toute tentative d&apos;atteinte à la sécurité ou au bon fonctionnement de la plateforme.</li>
      </ul>

      <h2>5. Conseils de sécurité</h2>
      <ul>
        <li>Ne versez jamais d&apos;acompte (Mobile Money, virement, transfert d&apos;argent) à un interlocuteur que vous n&apos;avez pas vérifié.</li>
        <li>Vérifiez l&apos;existence de l&apos;entreprise (RCCM, NIU, adresse) et, si possible, la marchandise avant paiement.</li>
        <li>Formalisez vos accords par écrit (bon de commande, contrat, facture).</li>
        <li>Signalez immédiatement tout comportement suspect via le lien « Signaler ».</li>
      </ul>

      <h2>6. Modération et signalement</h2>
      <p>
        Tout utilisateur peut signaler un contenu via le lien « Signaler ». {SITE.name} peut retirer, sans
        préavis, tout contenu contraire aux présentes conditions ou à la loi, et en informe son auteur lorsque
        cela est possible, en précisant le motif. Les contenus manifestement illicites peuvent être transmis
        aux autorités compétentes.
      </p>

      <h2>7. Responsabilité</h2>
      <p>
        {SITE.name} met en œuvre les moyens raisonnables pour assurer la disponibilité et la sécurité du
        service, sans garantie de fonctionnement ininterrompu. Sa responsabilité ne saurait être engagée du
        fait des contenus publiés par les utilisateurs, ni des relations commerciales nouées entre eux.
      </p>

      <h2>8. Contenus et propriété intellectuelle</h2>
      <p>
        L&apos;utilisateur garantit disposer des droits sur les contenus qu&apos;il publie et autorise
        {" "}{SITE.name} à les afficher sur la plateforme pendant leur durée de publication. La marque, le
        design et le code du site sont la propriété de l&apos;éditeur.
      </p>

      <h2>9. Données personnelles</h2>
      <p>Le traitement des données est décrit dans la <a href="/confidentialite">politique de confidentialité</a>.</p>

      <h2>10. Évolution et droit applicable</h2>
      <p>
        Ces conditions peuvent évoluer ; la version applicable est celle en ligne au moment de la publication.
        Elles sont régies par le droit camerounais, sous réserve des dispositions impératives du pays de
        l&apos;utilisateur. À défaut d&apos;accord amiable, tout litige relève des juridictions compétentes du
        ressort du siège de l&apos;éditeur.
      </p>
      <p>Contact : {e.email}</p>
    </LegalPage>
  );
}
