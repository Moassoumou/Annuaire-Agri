import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Confidentialite() {
  const e = SITE.editeur;
  return (
    <LegalPage title="Politique de confidentialité">
      <p>
        Cette politique explique comment {SITE.name} traite les données personnelles de ses utilisateurs,
        conformément à la loi camerounaise n° 2024/017 du 23 décembre 2024 relative à la protection des
        données à caractère personnel, à la loi n° 2010/012 du 21 décembre 2010 relative à la cybersécurité et
        à la cybercriminalité et, pour les personnes situées dans l&apos;Union européenne, au Règlement
        général sur la protection des données (RGPD, règlement (UE) 2016/679).
      </p>

      <h2>1. Responsable du traitement</h2>
      <p>{e.nom}, {e.adresse} — contact : {e.email}.</p>

      <h2>2. Données collectées</h2>
      <ul>
        <li><strong>Demandes</strong> : nom, entreprise, email, téléphone, pays, ville/région et contenu de la demande.</li>
        <li><strong>Propositions</strong> : nom, entreprise, email, téléphone, message et prix proposé.</li>
        <li><strong>Fiches de l&apos;annuaire</strong> : nom du contact, structure, profil, pays, ville/région, description, email, téléphone, site web.</li>
        <li><strong>Signalements</strong> : motif, précisions et, si vous la donnez, votre adresse email.</li>
        <li>
          <strong>Données techniques de sécurité</strong> : votre adresse IP est transformée en empreinte
          irréversible (hachage) pour limiter les abus (spam, robots). L&apos;adresse IP n&apos;est jamais
          stockée en clair ; l&apos;empreinte est effacée automatiquement, en règle générale sous 48 heures.
        </li>
      </ul>
      <p>Nous ne collectons aucune donnée sensible et n&apos;avons pas besoin d&apos;en recevoir : ne publiez pas de telles informations.</p>

      <h2>3. Finalités et fondements</h2>
      <ul>
        <li>Publier les demandes, transmettre les propositions et afficher l&apos;annuaire — exécution du service demandé (acceptation des CGU).</li>
        <li>Vous envoyer les emails liés au service (liens d&apos;accès, nouvelles propositions) — exécution du service.</li>
        <li>Prévenir la fraude, le spam et modérer les contenus — intérêt légitime et obligations légales.</li>
      </ul>
      <p>Vos données ne sont ni vendues, ni louées, ni utilisées à des fins publicitaires.</p>

      <h2>4. Qui voit vos données ?</h2>
      <ul>
        <li><strong>Public</strong> : le contenu des demandes, le nom et l&apos;entreprise du demandeur (jamais son email ni son téléphone) ; les fiches de l&apos;annuaire, dont l&apos;email et le téléphone ne sont affichés qu&apos;après une action volontaire du visiteur, avec une protection contre les robots.</li>
        <li><strong>L&apos;auteur d&apos;une demande</strong> reçoit les coordonnées des personnes qui lui font une proposition.</li>
        <li><strong>L&apos;équipe de modération</strong> de {SITE.name}.</li>
        <li>
          <strong>Nos sous-traitants techniques</strong> : Vercel Inc. (hébergement, États-Unis), Neon, Inc.
          (base de données hébergée dans l&apos;Union européenne) et, le cas échéant, Resend (envoi
          d&apos;emails, États-Unis). Ces transferts hors du Cameroun et hors de l&apos;Union européenne sont
          encadrés par les garanties contractuelles de ces prestataires (clauses contractuelles types de la
          Commission européenne et/ou EU-US Data Privacy Framework).
        </li>
      </ul>

      <h2>5. Durées de conservation</h2>
      <ul>
        <li>Demandes et propositions : jusqu&apos;à leur suppression par l&apos;auteur, et au plus tard {SITE.retentionMois} mois après la clôture ou l&apos;expiration de la demande (suppression automatique).</li>
        <li>Fiches de l&apos;annuaire : jusqu&apos;à leur suppression par leur titulaire ou par la modération.</li>
        <li>Signalements : 12 mois après leur traitement.</li>
        <li>Empreintes techniques anti-abus : en règle générale moins de 48 heures.</li>
      </ul>

      <h2>6. Vos droits</h2>
      <p>
        Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, d&apos;opposition, de
        limitation et de portabilité de vos données. Vous pouvez modifier ou supprimer vous-même votre
        demande ou votre fiche depuis votre lien privé (lien perdu ? <a href="/acces">retrouvez vos accès</a>).
        Pour toute autre demande : {e.email}. Nous répondons dans un délai d&apos;un mois.
      </p>
      <p>
        Vous pouvez également introduire une réclamation auprès de l&apos;autorité de contrôle compétente :
        au Cameroun, l&apos;autorité de protection des données personnelles instituée par la loi n° 2024/017 ;
        dans l&apos;Union européenne, l&apos;autorité de votre pays de résidence (par exemple la CNIL en France).
      </p>

      <h2>7. Cookies</h2>
      <p>
        Le site n&apos;utilise aucun cookie publicitaire ni de mesure d&apos;audience. Seul un cookie technique
        strictement nécessaire est déposé pour la session des administrateurs. Aucun consentement n&apos;est
        donc requis.
      </p>

      <h2>8. Sécurité</h2>
      <p>
        Les échanges sont chiffrés (HTTPS), les liens d&apos;accès privés ne sont stockés que sous forme
        d&apos;empreinte cryptographique, les accès aux formulaires sont limités pour empêcher les abus et
        l&apos;accès à l&apos;administration est protégé. En cas de violation de données susceptible de vous
        affecter, vous et les autorités compétentes serez informés dans les délais prévus par la loi.
      </p>

      <h2>9. Public concerné</h2>
      <p>Le service est réservé aux professionnels majeurs agissant dans le cadre de leur activité.</p>
    </LegalPage>
  );
}
