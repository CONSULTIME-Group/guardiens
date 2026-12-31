import PageMeta from "@/components/PageMeta";
import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import LegalVersionNotice from "@/components/legal/LegalVersionNotice";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import { useSearchParams } from "@/lib/router-compat";
import { legalVersionHeading, selectLegalPageVersion } from "@/lib/legalPageVersion";

const Privacy = () => {
  // Lot RGPD6 : la version 10 s'affiche à sa date d'effet, ou avec ?version=N (10 et suivantes) dès sa publication.
  const [params] = useSearchParams();
  useScrollToHash();
  const requested = params.get("version");
  const selection = selectLegalPageVersion("privacy", requested && /^\d+$/.test(requested) && Number(requested) >= 10 ? requested : null);
  const v10 = Number(selection.shown.version) >= 10;
  // Lot CONF11 : réponses à la lettre du troisième jour (ENV1).
  const v11 = Number(selection.shown.version) >= 11;
  // Lot CONF12 : réponses de l'accueil (ACC1) et parrainage (PAR1).
  const v12 = Number(selection.shown.version) >= 12;
  // Lot CONF13 (1er janvier 2027) : photos du foyer et photos de gardien sur la page publique.
  const v13 = Number(selection.shown.version) >= 13;
  // Lot ASSO-5b (2 janvier 2027) : aider une association.
  const v14 = Number(selection.shown.version) >= 14;
  // Lot CGU12 (30/12/2026) : groupes de sortie.
  const v15 = Number(selection.shown.version) >= 15;
  // Lot ALM16 : la durée des échanges avec Alma, et leur effacement par le membre.
  const v16 = Number(selection.shown.version) >= 16;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageMeta
        title="Politique de confidentialité | Guardiens"
        description="Comment Guardiens protège vos données personnelles : collecte, conservation, sous-traitants, cookies et exercice de vos droits RGPD."
        path="/confidentialite"
      />
      <PublicHeader />

      <main id="main-content" className="px-6 md:px-12 py-16 max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">Politique de confidentialité</h1>
        <p className="text-sm text-muted-foreground mb-8">
          {v10 ? legalVersionHeading("privacy", selection.shown.version) : "Version 9, dernière mise à jour : 24 décembre 2026"}
        </p>
        {(selection.upcoming || (v10 && selection.shown !== selection.inForce)) && (
          <LegalVersionNotice label="règles de confidentialité" path="/confidentialite" selection={selection} />
        )}

        <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
          <p>
            La présente Politique de confidentialité décrit les modalités de collecte, d'utilisation, de conservation et de protection des données personnelles des utilisateurs de la plateforme Guardiens (<a href="https://guardiens.fr" className="text-primary hover:underline">guardiens.fr</a>). Elle s'applique conjointement aux <a href="/cgu" className="text-primary hover:underline">Conditions Générales d'Utilisation</a>, dont elle fait partie intégrante.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">1. Responsable du traitement</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong className="text-foreground">Jérémie Martinot</strong>, entrepreneur individuel</li>
            <li><strong className="text-foreground">Adresse</strong> : 22 rue Juiverie, 69005 Lyon, France</li>
            <li><strong className="text-foreground">SIRET</strong> : 894 864 040 00015</li>
            <li><strong className="text-foreground">Contact général</strong> : <a href="mailto:contact@guardiens.fr" className="text-primary hover:underline">contact@guardiens.fr</a></li>
          </ul>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">2. Point de contact protection des données</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong className="text-foreground">Email</strong> : <a href="mailto:contact@guardiens.fr" className="text-primary hover:underline">contact@guardiens.fr</a>, objet « Données personnelles »</li>
          </ul>
          <p>
            Le responsable du traitement traite lui-même les questions relatives aux données personnelles. Compte tenu de la taille de la structure, la désignation d'un délégué à la protection des données relève du choix de l'éditeur (article 37 du RGPD).
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">3. Données collectées</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong className="text-foreground">3.1 Identification</strong> : nom, prénom, email, mot de passe haché (bcrypt).</li>
            <li><strong className="text-foreground">3.2 Profil</strong> : photo, biographie, ville, code postal, rôle, préférences, mode de vie, photos de logement et d'animaux.</li>
            <li><strong className="text-foreground">3.3 Animaux et propriétés</strong> : espèce, race, âge, caractère, type de logement, surface, équipements.</li>
            <li><strong className="text-foreground">3.4 Communication</strong> : messages internes, candidatures, avis, écussons.</li>
            <li><strong className="text-foreground">3.5 Géolocalisation</strong> : coordonnées approximatives via code postal, adresse précise uniquement après confirmation d'une garde.</li>
            <li><strong className="text-foreground">3.6 Paiement</strong> : aucune donnée bancaire complète conservée, traitement délégué à Stripe Payments Europe Limited (Dublin).</li>
            <li><strong className="text-foreground">3.7 Technique</strong> : IP, navigateur, système d'exploitation, logs, {v10 ? "pages visitées et étapes suivies sur le site (voir l'article 9)" : "pages visitées (sous consentement)"}.</li>
            <li><strong className="text-foreground">3.8 Vérification d'identité (facultative)</strong> : photo d'une pièce d'identité officielle (carte nationale d'identité, passeport, permis de conduire ou titre de séjour) et, à titre facultatif, selfie pris depuis l'application, déposés volontairement par le membre qui souhaite obtenir le badge Identité vérifiée, avec le prénom et le nom inscrits sur la pièce. Finalité : confiance entre membres et prévention des usurpations. Base légale : consentement, retirable à tout moment. Une analyse automatisée, fondée sur l'intelligence artificielle, examine la pièce : nature du document, pays, lisibilité, signes apparents d'authenticité ; les dates, le prénom et le nom lus sur la pièce sont comparés par le code de la Plateforme aux informations données par le membre. Le selfie sert à la relecture par l'équipe. Une pièce claire, valable et au même nom est validée automatiquement ; toute autre pièce est relue par une personne de l'équipe, qui décide : aucun refus n'est automatique. Le seul effet de la décision porte sur le badge : l'inscription et l'usage de la Plateforme restent ouverts à tout membre, avec ou sans badge, y compris après un refus. L'équipe consulte les dossiers et l'historique des décisions dans une interface d'administration dédiée ; elle peut à tout moment revenir sur une décision, demander un nouveau document ou retirer un badge. Toute personne peut demander un réexamen humain en écrivant à <a href="mailto:contact@guardiens.fr" className="text-primary hover:underline">contact@guardiens.fr</a>. La pièce, le selfie, le nom donné à l'envoi et les informations lues sur la pièce sont effacés automatiquement 30 jours après la décision. Le nom reste entre le membre et l'équipe.</li>
            <li><strong className="text-foreground">3.9 Données professionnelles (optionnelles)</strong> : numéro SIRET, raison sociale, spécialité, tarif indicatif, et pièces justificatives (Kbis, diplômes, certificat ACACED, attestation de responsabilité civile professionnelle) déposées par les membres exerçant à titre professionnel. Finalité : affichage du statut professionnel et vérification de son authenticité. Base légale : consentement. Ces pièces font également l'objet d'une analyse automatisée, suivie le cas échéant d'un examen humain.</li>
            <li><strong className="text-foreground">3.10 Échanges avec Alma et aides à la rédaction</strong> : messages écrits ou dictés à Alma, l'assistante de la Plateforme (la voix est transcrite en texte, l'enregistrement est utilisé pour la seule transcription), textes soumis aux aides à la rédaction (annonce, profil) et photos analysées pour en vérifier la qualité. Finalité : répondre au membre et l'aider à utiliser la Plateforme. Base légale : exécution du contrat. Ces contenus sont traités par des modèles d'intelligence artificielle fournis par les sous-traitants décrits à l'article 6.{v16 && " Vous relisez vos échanges avec Alma sur sa page, et vous les effacez quand vous le souhaitez, un par un ou tous à la fois. L'équipe peut les relire pour corriger ses réponses."}</li>
            {v11 && <li><strong className="text-foreground">3.11 Vos envies</strong> : si vous répondez à notre lettre « Qu'est-ce qui vous ferait envie ? », nous gardons vos choix et votre mot. Cette réponse est facultative et réservée à l'équipe. Elle sert à choisir ce que nous vous proposons. Base légale : intérêt légitime. Vous pouvez la modifier depuis le lien reçu, ou demander son effacement à tout moment. Elle est effacée avec votre compte.</li>}
            {v12 && <>
            <li><strong className="text-foreground">3.12 Vos goûts et vos réponses à l'accueil</strong> : ce qui vous tente sur Guardiens, ce que vous aimez et comment (par exemple une randonnée tranquille, le week-end), votre façon de vous déplacer, la distance que vous feriez pour une sortie et la région où vous rêvez d'aller. Ces réponses sont facultatives. Elles servent à vous proposer des gardes, des sorties et des coups de main qui vous ressemblent, dans votre espace et dans les emails que vous acceptez de recevoir. Base légale : intérêt légitime. Une partie se voit sur votre profil (article 3 bis). La distance et le détail de vos goûts restent entre vous et l'équipe. Vous changez vos réponses, ou vous arrêtez les propositions, à tout moment depuis les centres d'intérêt de votre profil. Nous pouvons aussi indiquer à un membre combien de personnes partagent un goût près de chez lui, à partir de dix et sans nommer personne.</li>
            <li><strong className="text-foreground">3.13 Parrainage</strong> : si vous vous inscrivez grâce au lien d'un membre, nous gardons ce rattachement. Ce membre voit votre prénom et l'étape où vous en êtes (inscription, profil, première annonce ou première garde). Finalité : lui attribuer ses points. Base légale : intérêt légitime.</li>
            </>}
            {v14 && <li id="aider-une-association" className="scroll-mt-24"><strong className="text-foreground">3.14 Aider une association</strong> : si vous indiquez dans votre profil que vous aimeriez aider une association, nous gardons vos réponses : qui vous aimeriez aider, ce que vous pouvez faire, votre rythme et vos départements. Ces réponses sont facultatives et réservées à l'équipe. Elles nous servent à savoir où se trouvent les personnes prêtes à aider. Nous affichons seulement leur nombre par département, à partir de trois personnes. Si vous cochez « Prévenez-moi par email », nous les utilisons aussi pour vous écrire, une fois par mois au plus, quand une association cherche de l'aide dans vos départements, ou partout en France. Vos réponses et vos coordonnées restent chez Guardiens : c'est vous qui contactez l'association. Base légale : consentement. Vous modifiez ou effacez vos réponses depuis votre profil, et vous arrêtez les emails depuis chaque message.</li>}
            {v15 && <li id="groupes-de-sortie" className="scroll-mt-24"><strong className="text-foreground">3.15 Groupes de sortie</strong> : si vous répondez « Oui » à une activité, nous enregistrons cette envie, le mois et votre secteur, pour vous réunir avec des membres qui ont la même, à 30 km au plus ou pour la même destination. Dans le groupe, nous enregistrons vos jours libres, votre vote, votre place à la sortie et vos messages. Les membres du groupe voient votre prénom, votre photo de profil, votre badge d'identité, vos jours et vos messages. Votre vote reste secret pour les autres membres. La page publique du groupe montre l'activité, le secteur, le mois, le nombre de personnes, puis le jour et le lieu, sans votre prénom ni votre photo. Si vous acceptez d'être capitaine, la fiche de la sortie affiche à tous votre prénom, votre badge d'identité et la date de votre inscription. Si vous répondez « Pas ce mois-ci », nous le retenons pour ne plus vous poser la question ce mois-là.</li>}
          </ul>
          <p>
            Les annonces, les candidatures, les propositions d'aide, les messages et les biographies font l'objet d'un contrôle automatisé, dont certains outils fondés sur l'intelligence artificielle, destiné à repérer les contenus contraires aux conditions d'utilisation. Une personne de l'équipe peut revoir toute décision issue de ces outils, d'office ou à la demande de la personne concernée. Base légale : intérêt légitime.
          </p>

          <h2 id="visibilite" className="scroll-mt-24 font-heading text-xl font-bold text-foreground pt-4">3 bis. Ce qui est visible publiquement</h2>
          <p>
            Sur Guardiens, votre profil sert à vous faire connaître des gens du coin. Certaines informations sont donc visibles par tous, y compris les visiteurs non inscrits et les moteurs de recherche, tant que votre réglage de visibilité le permet :
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong className="text-foreground">Votre profil</strong> : votre prénom, votre photo de profil si vous en avez ajouté une, votre ville, votre présentation, vos avis et vos badges.{v12 && " Si vous les avez remplis : vos goûts, ce qui vous tente sur Guardiens, votre façon de vous déplacer, la région où vous rêvez d'aller, les animaux que vous gardez et votre façon de venir."}</li>
            <li><strong className="text-foreground">Vos annonces de garde</strong> : votre prénom, votre photo, la commune, la période de la garde (par exemple « fin décembre »), une présentation de votre logement avec sa photo principale, et vos animaux. {v13 ? "Les dates exactes sont réservées aux membres connectés, ainsi que les autres photos du logement sur l'annonce." : "Les dates exactes et les autres photos du logement sont réservées aux membres connectés."}</li>
            {v13 && <>
              <li><strong className="text-foreground">Votre foyer</strong> : les photos que vous ajoutez à la galerie de votre maison, et vos animaux, apparaissent sur votre page publique.</li>
              <li><strong className="text-foreground">Vos photos de gardien</strong> : elles sont réservées aux membres connectés, sauf si vous choisissez de les montrer à tous depuis votre galerie. Vous pouvez changer d'avis à tout moment.</li>
            </>}
          </ul>
          <p>
            <strong className="text-foreground">Ne sont jamais publics</strong> : votre nom de famille, votre adresse email, votre adresse exacte (partagée seulement avec le gardien choisi), votre date de naissance et vos documents d'identité, conservés dans un espace privé.
          </p>
          <p>
            <strong className="text-foreground">Vous gardez la main</strong> : la photo est facultative, vous pouvez modifier ou retirer à tout moment vos informations, et le réglage « Visibilité de mon profil » de vos <a href="/settings?section=privacy" className="text-primary hover:underline">paramètres</a> réserve votre profil aux membres connectés, ce qui le retire des moteurs de recherche. Le retrait des résultats de recherche peut prendre quelques semaines, selon les moteurs. Vous pouvez aussi supprimer votre compte. Pour exercer vos droits d'accès, de rectification, d'opposition ou d'effacement : <a href="mailto:contact@guardiens.fr" className="text-primary hover:underline">contact@guardiens.fr</a>.
          </p>

          {v10 && (
          <p>
            <strong className="text-foreground">Mise en avant</strong> : si vous avez accepté la version 11 de nos conditions, nous pouvons montrer un extrait de vos avis, vos annonces, votre prénom, votre commune et le nom de vos animaux sur notre accueil, dans nos emails et sur nos réseaux, pour faire connaître Guardiens. Une photo de vous, une publicité ou un article de presse demandent toujours votre accord à part. Vous pouvez vous opposer à toute mise en avant, sans motif, avec le réglage « Mise en avant de mes contenus » de vos <a href="/settings?section=privacy" className="text-primary hover:underline">paramètres</a>.
          </p>
          )}

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">4. Finalités et bases légales (art. 6 RGPD)</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>Création et gestion du compte : exécution du contrat (art. 6.1.b)</li>
            <li>Mise en relation propriétaires/gardiens : exécution du contrat</li>
            <li>Messagerie interne : exécution du contrat</li>
            <li>Notifications transactionnelles : exécution du contrat</li>
            <li>Notifications marketing : consentement (art. 6.1.a)</li>
            {v10 ? (
              <>
                <li>Mesure d'audience par Google Analytics et mesure des publicités : consentement</li>
                <li>Mesure interne du site et mesure d'audience par Matomo : intérêt légitime (comprendre ce qui bloque et améliorer le service). Vous pouvez vous y opposer à tout moment, sans motif, sur la page <a href="/cookies#mesure-interne-titre" className="text-primary hover:underline">cookies</a>.</li>
              </>
            ) : (
              <li>Mesure d'audience et mesure des publicités : consentement</li>
            )}
            {v12 && <li>Propositions selon vos goûts et vos réponses : intérêt légitime (vous montrer ce qui vous ressemble), avec un arrêt sans motif depuis votre profil</li>}
            {v12 && <li>Parrainage : intérêt légitime</li>}
            {v14 && <li>Aide aux associations et emails « Prévenez-moi » : consentement (art. 6.1.a)</li>}
            {v14 && <li>Mesure des ouvertures et des clics dans nos emails : intérêt légitime (savoir quels emails vous sont utiles). Vous arrêtez le suivi de vos ouvertures sans motif, dans vos <a href="/email-preferences" className="text-primary hover:underline">préférences email</a>.</li>}
            {v15 && <>
            <li>Former et faire vivre un groupe de sortie après votre « Oui » : exécution du contrat</li>
            <li>Vous suggérer une activité selon vos centres d'intérêt : intérêt légitime, avec un arrêt sans motif depuis votre profil</li>
            <li>Signalements et blocages dans un groupe : intérêt légitime, la sécurité des membres</li>
            </>}
            <li>Modération et lutte contre la fraude : intérêt légitime (art. 6.1.f)</li>
            <li>Assistance par Alma, aides à la rédaction, {v16 ? "analyse des photos (qualité et nom de ce qu'elles montrent)" : "analyse de la qualité des photos"} : exécution du contrat</li>
            {v10 && <>
            <li>Mise en avant de contenus déjà publics (avis, annonces) : intérêt légitime (art. 6.1.f), faire connaître la Plateforme par des expériences réelles, avec un droit d'opposition sans motif</li>
            <li>Photo reconnaissable, publicité nominative, presse, témoignage : consentement (art. 6.1.a)</li>
            </>}
            <li>Amélioration du service, statistiques anonymisées : intérêt légitime</li>
            <li>Mesure du canal d'arrivée à l'inscription : intérêt légitime. Nous enregistrons le canal par lequel vous êtes arrivé (par exemple un moteur de recherche ou une publicité) pour mesurer nos actions, sans identifiant publicitaire.</li>
            <li>Réponse à « Comment avez-vous connu Guardiens ? » : consentement. Cette question est facultative. Votre réponse sert à savoir où parler de Guardiens et reste réservée à l'équipe.</li>
            <li>Preuve du traitement d'une demande de suppression et arrêt des envois : intérêt légitime (art. 6.1.f)</li>
            <li>Obligations comptables et fiscales : obligation légale (art. 6.1.c)</li>
          </ul>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">5. Durée de conservation</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>Données de compte actif : durée de l'inscription</li>
            <li>Données après suppression : anonymisation immédiate du compte et effacement des documents et fichiers. Les avis et les messages sont conservés sous forme anonymisée, sans lien avec une personne identifiable, pour préserver l'intégrité des échanges entre membres et du système d'évaluation. La purge des sauvegardes techniques intervient dans un délai maximal de 30 jours.</li>
            <li>Preuve de votre demande de suppression : votre adresse email, la date de la demande et celle de son traitement sont gardées à part pendant un an. Elles servent à prouver que votre demande a été traitée et à arrêter tous nos envois vers cette adresse. Votre adresse est ensuite effacée automatiquement, seules les dates restent.</li>
            <li>Pièce d'identité, nom lu sur la pièce et selfie facultatif : effacement automatique 30 jours après la décision de vérification</li>
            <li>Documents professionnels : effacement 30 jours après la décision, ou sur demande du membre</li>
            <li>Journal des vérifications : conservation du résultat sans le document, 12 mois</li>
            <li>{v15 ? "Messages entre deux membres" : "Messages"} : durée du compte, anonymisés à la suppression</li>
            {v15 && <>
            <li>Messages, jours et votes d'un groupe de sortie : vie du groupe, puis 30 jours après sa fermeture. Un message signalé est gardé jusqu'à la décision de l'équipe.</li>
            <li>Réponse « Pas ce mois-ci » : trois mois après le mois concerné</li>
            <li>Participation à une sortie : durée du compte</li>
            </>}
            {v12 && <li>Goûts et réponses à l'accueil : durée du compte, puis effacement</li>}
            {v12 && <li>Parrainage : durée du compte. À la suppression du compte, le rattachement reste sous forme anonymisée et le prénom disparaît.</li>}
            {v14 && <li>Réponses sur l'aide aux associations : jusqu'à ce que vous les effaciez, ou jusqu'à la suppression de votre compte. La date de votre accord aux emails est gardée avec elles.</li>}
            {v16 && <li>Échanges avec Alma : 12 mois, puis suppression automatique. Ceux que vous effacez disparaissent aussitôt. À la suppression de votre compte, tous sont effacés.</li>}
            {v14 && <li>Emails envoyés, ouvertures et clics : durée du compte, puis anonymisation</li>}
            <li>Avis publiés : anonymisés après suppression du compte (intérêt légitime)</li>
            <li>Logs de connexion : 12 mois (art. L. 34-1 CPCE)</li>
            <li>Facturation : 10 ans (art. L. 123-22 C. com.)</li>
            <li>Cookies de mesure d'audience et de mesure des publicités : 13 mois maximum</li>
            {v10 && <li>Mesure interne et données de visite Matomo : 13 mois, puis suppression automatique. À la suppression de votre compte, le lien entre la mesure interne et vous est coupé.</li>}
          </ul>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">6. Sous-traitants et destinataires</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong className="text-foreground">Supabase Inc.</strong> : hébergement BDD, authentification, stockage. Localisation Union européenne (Francfort, Allemagne). Aucun transfert hors UE.</li>
            <li><strong className="text-foreground">Cloudflare Ireland Limited</strong> : DNS, CDN, protection anti-DDoS. Entité contractante Union européenne (Dublin). Réseau technique mondial encadré par SCC UE + EU-US Data Privacy Framework.</li>
            <li><strong className="text-foreground">Stripe Payments Europe Ltd.</strong> : traitement des paiements. Union européenne (Dublin).</li>
            <li><strong className="text-foreground">Lovable Labs Incorporated</strong> : interface de développement et déploiement. Société d'origine suédoise, représentant UE Lovable Labs AB (Stockholm). Clauses contractuelles types (SCC) Module 2, décision UE 2021/914.</li>
            <li><strong className="text-foreground">Resend Inc.</strong> : envoi d'emails transactionnels. États-Unis. SCC UE + EU-US Data Privacy Framework.</li>
            <li><strong className="text-foreground">Prerender LLC</strong> : pré-rendu SEO. États-Unis. SCC UE + EU-US Data Privacy Framework.</li>
            <li><strong className="text-foreground">Google LLC</strong> (via Google Ireland Ltd.) : mesure d'audience Google Analytics 4 et mesure des publicités Google Ads (compter les inscriptions issues d'une publicité), uniquement sous consentement. Union européenne (Dublin), transferts US encadrés SCC UE + EU-US Data Privacy Framework.</li>
            {v10 && <li><strong className="text-foreground">InnoCraft Ltd (Matomo Cloud)</strong> : mesure d'audience sans cookie. Données et sauvegardes hébergées dans l'Union européenne (Francfort et Dublin). Société établie en Nouvelle-Zélande, pays reconnu par la Commission européenne comme offrant un niveau de protection adéquat.</li>}
            <li><strong className="text-foreground">Lovable Labs (passerelle d'intelligence artificielle)</strong> : acheminement des requêtes d'intelligence artificielle (vérification d'identité, analyse de photos, aides à la rédaction, Alma, transcription de la voix) vers les fournisseurs de modèles ci-dessous. Clauses contractuelles types (SCC) Module 2.</li>
            <li><strong className="text-foreground">Google LLC (modèles Gemini)</strong> : analyse automatisée des pièces d'identité et des photos, réponses d'Alma, aides à la rédaction. États-Unis, transferts encadrés par l'EU-US Data Privacy Framework ou les SCC.</li>
            <li><strong className="text-foreground">OpenAI (modèles de transcription)</strong> : transcription en texte des messages vocaux adressés à Alma. États-Unis, transferts encadrés par l'EU-US Data Privacy Framework ou les SCC.</li>
            <li><strong className="text-foreground">Services de notification des navigateurs</strong> (Google, Apple, Mozilla) : acheminement des notifications push, à partir de l'adresse technique de l'appareil, pour les membres qui les activent.</li>
          </ul>
          <p>
            <strong className="text-foreground">Aucune donnée n'est vendue à des tiers.</strong> Les données ne sont communiquées à des autorités publiques qu'en cas de réquisition légale.
          </p>
          

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">7. Transferts hors Union européenne</h2>
          <p>
            La majorité des données sont hébergées au sein de l'Union européenne. Certains sous-traitants secondaires (Resend, Prerender, Google Analytics, fournisseurs de modèles d'intelligence artificielle, services de notification des navigateurs) sont susceptibles de traiter les données depuis les États-Unis. Ces transferts sont encadrés par le EU-US Data Privacy Framework (décision UE 2023/1795) ou par les clauses contractuelles types Module 2 (décision UE 2021/914). Ces mécanismes garantissent un niveau de protection équivalent au RGPD.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">8. Vos droits (art. 15 à 22 RGPD)</h2>
          <p>
            Droit d'accès, de rectification, à l'effacement, à la limitation, à la portabilité, d'opposition, retrait du consentement à tout moment, directives post-mortem (art. 85 LIL).
          </p>
          <p>
            <strong className="text-foreground">Exercice</strong> : <a href="mailto:contact@guardiens.fr" className="text-primary hover:underline">contact@guardiens.fr</a>. Délai de réponse : 30 jours, prolongeable à 60 jours pour les demandes complexes.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">9. Cookies et traceurs</h2>
          <p>
            <strong className="text-foreground">Cookies strictement nécessaires</strong> (sans consentement) : authentification Supabase, préférences d'affichage, sécurité anti-bot Cloudflare, identifiant technique Lovable.
          </p>
          <p>
            <strong className="text-foreground">Cookies de mesure d'audience</strong> (avec consentement) : Google Analytics 4, anonymisation IP activée, refus aussi simple que l'acceptation, retrait possible via "Gérer mes cookies" dans le pied de page.
          </p>
          <p>
            <strong className="text-foreground">Cookies de mesure des publicités</strong> (avec consentement) : Google Ads mesure les inscriptions confirmées avec un espace Propriétaire, pour évaluer les publicités et orienter leur diffusion vers cet objectif. Le signal d'inscription ne contient ni nom, ni email, ni identifiant de compte ; Google peut recevoir l'adresse de la page, des informations techniques de connexion et ses identifiants publicitaires. Aucun cookie de retargeting, aucune personnalisation publicitaire. Vous pouvez retirer votre accord via « Gérer mes cookies » dans le pied de page. Les règles de Google pour cette mesure sont décrites sur <a href="https://business.safety.google/privacy/" className="text-primary hover:underline" target="_blank" rel="noreferrer">business.safety.google/privacy</a>. Détail complet sur la page <a href="/cookies" className="text-primary hover:underline">/cookies</a>.
          </p>

          {v10 && (
            <>
              <p>
                <strong className="text-foreground">Mesure interne</strong> (sans cookie) : Guardiens enregistre dans sa propre base les pages vues, les étapes suivies (inscription, publication, candidature), le type d'appareil et le site de provenance. Quand vous êtes connecté, ces informations sont rattachées à votre compte. Elles servent à repérer les blocages, à améliorer le site et à aider un membre qui le demande. Elles sont réservées à l'équipe.
              </p>
              <p>
                <strong className="text-foreground">Matomo</strong> (sans cookie) : à chaque page, Matomo reçoit le chemin de la page sans ses paramètres, le domaine du site de provenance et les informations techniques de connexion. Votre adresse IP est tronquée avant d'être enregistrée. Matomo ne reçoit ni votre nom, ni votre email, ni l'identifiant de votre compte.
              </p>
              <p>
                <strong className="text-foreground">Vous opposer</strong> : un interrupteur sur la page <a href="/cookies#mesure-interne-titre" className="text-primary hover:underline">cookies</a> arrête ces deux mesures sur votre navigateur.
              </p>
            </>
          )}

          {v14 && (
            <p id="suivi-des-emails" className="scroll-mt-24">
              <strong className="text-foreground">Suivi de nos emails</strong> : nos emails contiennent une image invisible et des liens suivis. Ils nous disent si un email a été ouvert, à quel moment, et quel lien a été touché. Nous mesurons ainsi ce que chaque email apporte et nous adaptons nos envois. Ces informations sont rattachées à votre adresse et réservées à l'équipe. Nous n'y joignons ni votre adresse IP, ni votre appareil. Vous arrêtez le suivi de vos ouvertures à tout moment dans vos <a href="/email-preferences" className="text-primary hover:underline">préférences email</a>, et vous continuez à recevoir vos emails.
            </p>
          )}

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">10. Sécurité</h2>
          <p>
            Échanges chiffrés (HTTPS), mots de passe conservés sous forme hachée, règles d'accès appliquées par la base de données à chaque lecture et écriture (Row Level Security), accès d'administration réservé à l'équipe de l'éditeur.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">11. Violation de données</h2>
          <p>
            Conformément aux articles 33 et 34 du RGPD : notification CNIL sous 72 heures, information directe des utilisateurs concernés en cas de risque élevé, registre interne des violations.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">12. Mineurs</h2>
          <p>
            La Plateforme est réservée aux personnes majeures (18 ans révolus), qui déclarent leur majorité à l'inscription. Guardiens supprime tout compte dont il apprend qu'il a été créé par un mineur, avec les données associées. Les contenus publiés (profils, annonces, photos, besoins, avis) montrent des adultes, des animaux et des lieux ; un mineur y apparaît seulement de façon anonyme, et tout élément permettant de l'identifier ou de le localiser (prénom, école, emploi du temps) en est exclu. Guardiens masque ou retire un contenu contraire à cette règle dès qu'il en a connaissance.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">13. Modification</h2>
          <p>
            Toute modification substantielle est notifiée par email et sur la Plateforme 30 jours avant entrée en vigueur.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">14. Réclamation CNIL</h2>
          <p>
            CNIL : <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">www.cnil.fr/fr/plaintes</a>, 3 Place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, tél. 01 53 73 22 22.
          </p>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};

export default Privacy;
