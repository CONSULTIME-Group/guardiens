import { Button } from "@/components/ui/button";
import { openCookiePreferences } from "@/lib/cookieConsent";
import MeasureOptOut from "@/components/legal/MeasureOptOut";
import PageMeta from "@/components/PageMeta";
import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

const ESSENTIAL_COOKIES: Array<{ name: string; issuer: string; purpose: string; duration: string }> = [
  { name: "sb-access-token", issuer: "Supabase", purpose: "Authentification de session", duration: "1 heure" },
  { name: "sb-refresh-token", issuer: "Supabase", purpose: "Renouvellement de session", duration: "7 jours" },
  { name: "__cf_bm", issuer: "Cloudflare", purpose: "Protection anti-bot", duration: "30 minutes" },
  { name: "cf_clearance", issuer: "Cloudflare", purpose: "Vérification challenge", duration: "30 jours" },
  { name: "__lovable_anonymous_id", issuer: "Lovable", purpose: "Identifiant technique anonyme pour le fonctionnement de l'interface", duration: "Session" },
  { name: "guardiens_lang", issuer: "Guardiens", purpose: "Préférence de langue", duration: "12 mois" },
  { name: "guardiens_cookie_consent_v1", issuer: "Guardiens", purpose: "Mémorisation du choix cookies (stockage local)", duration: "6 mois" },
  { name: "guardiens_mesure_opposition", issuer: "Guardiens", purpose: "Mémorisation de votre refus de la mesure interne (stockage local)", duration: "Jusqu'à votre changement d'avis" },
  { name: "sidebar:state", issuer: "Guardiens", purpose: "Position du menu latéral de l'espace membre", duration: "7 jours" },
  { name: "Notifications web", issuer: "Guardiens", purpose: "Abonnement aux notifications, seulement si vous les activez", duration: "Jusqu'à désactivation" },
];

const ANALYTICS_COOKIES: Array<{ name: string; issuer: string; purpose: string; duration: string }> = [
  { name: "_ga", issuer: "Google Analytics 4", purpose: "Identification anonyme du visiteur", duration: "13 mois" },
  { name: "_ga_XXXXX", issuer: "Google Analytics 4", purpose: "État de session", duration: "13 mois" },
];

const ADVERTISING_COOKIES: Array<{ name: string; issuer: string; purpose: string; duration: string }> = [
  { name: "aw.0", issuer: "Google Ads", purpose: "Comptage des conversions, seulement si vous acceptez la mesure des publicités", duration: "13 mois" },
  { name: "_gcl_aw", issuer: "Google Ads", purpose: "Rattachement d'une inscription au clic sur une publicité", duration: "3 mois" },
];

const Cookies = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageMeta
        title="Politique cookies | Guardiens"
        description="Politique cookies Guardiens : cookies strictement nécessaires, mesure d'audience et mesure des publicités sous consentement, aucun cookie de retargeting."
        path="/cookies"
      />
      <PublicHeader />

      <main id="main-content" className="px-6 md:px-12 py-16 max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">Politique cookies</h1>
        <p className="text-sm text-muted-foreground mb-8">Version 1, dernière mise à jour : 13 juillet 2026</p>

        <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
          <h2 className="font-heading text-xl font-bold text-foreground pt-4">1. Qu'est-ce qu'un cookie ?</h2>
          <p>
            Un cookie est un petit fichier texte déposé sur votre terminal (ordinateur, tablette, smartphone) lorsque vous consultez un site web. Il permet au site de reconnaître votre navigateur et de conserver certaines informations utiles à votre navigation.
          </p>
          <p>
            Certains cookies sont indispensables au fonctionnement du site. D'autres, comme les cookies de mesure d'audience, sont soumis à votre consentement préalable.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">2. Cookies utilisés par Guardiens</h2>

          <h3 className="font-heading text-lg font-semibold text-foreground pt-2">2.1 Cookies strictement nécessaires (sans consentement)</h3>
          <div className="not-prose overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Émetteur</TableHead>
                  <TableHead>Finalité</TableHead>
                  <TableHead>Durée</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ESSENTIAL_COOKIES.map((c) => (
                  <TableRow key={c.name}>
                    <TableCell className="font-mono text-xs">{c.name}</TableCell>
                    <TableCell>{c.issuer}</TableCell>
                    <TableCell>{c.purpose}</TableCell>
                    <TableCell>{c.duration}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <h3 className="font-heading text-lg font-semibold text-foreground pt-2">2.2 Cookies de mesure d'audience (avec consentement)</h3>
          <div className="not-prose overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Émetteur</TableHead>
                  <TableHead>Finalité</TableHead>
                  <TableHead>Durée</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ANALYTICS_COOKIES.map((c) => (
                  <TableRow key={c.name}>
                    <TableCell className="font-mono text-xs">{c.name}</TableCell>
                    <TableCell>{c.issuer}</TableCell>
                    <TableCell>{c.purpose}</TableCell>
                    <TableCell>{c.duration}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p>
            Ces cookies sont déposés seulement après votre accord, donné dans le bandeau affiché à votre première visite. Votre choix est conservé 6 mois, puis nous vous le redemandons. Anonymisation IP activée, signaux publicitaires désactivés.
          </p>

          <h3 className="font-heading text-lg font-semibold text-foreground pt-2">2.3 Cookies de mesure des publicités (avec consentement)</h3>
          <div className="not-prose overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Émetteur</TableHead>
                  <TableHead>Finalité</TableHead>
                  <TableHead>Durée</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ADVERTISING_COOKIES.map((c) => (
                  <TableRow key={c.name}>
                    <TableCell className="font-mono text-xs">{c.name}</TableCell>
                    <TableCell>{c.issuer}</TableCell>
                    <TableCell>{c.purpose}</TableCell>
                    <TableCell>{c.duration}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p>
            Ces cookies servent uniquement à savoir si une publicité a mené à une inscription. Ils ne servent ni au retargeting ni à personnaliser les publicités. La mesure s'arrête si vous refusez la mesure des publicités ou si vous retirez votre accord.
          </p>
          <p>
            Les règles de Google pour cette mesure sont décrites sur <a href="https://business.safety.google/privacy/" className="text-primary hover:underline" target="_blank" rel="noreferrer">business.safety.google/privacy</a>.
          </p>

          <h3 id="mesure-interne-titre" className="font-heading text-lg font-semibold text-foreground pt-2">2.4 Notre mesure interne, sans cookie</h3>
          <p>
            Guardiens compte aussi les pages vues et les étapes suivies (inscription, publication, candidature) pour repérer ce qui bloque et améliorer le site. Cette mesure fonctionne sans cookie. Quand vous êtes connecté, elle est rattachée à votre compte. Elle est conservée 13 mois et réservée à l'équipe. Avec votre accord « Mesure d'audience », votre navigateur garde en plus un numéro de visite le temps de l'onglet, et la campagne d'un email ouvert pendant 7 jours.
          </p>
          <p>Vous pouvez l'arrêter ici, sans condition. Le choix vaut pour ce navigateur.</p>
          <MeasureOptOut />

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">3. Gérer votre consentement</h2>
          <p>Vous pouvez à tout moment modifier votre choix par les moyens suivants :</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Cliquer sur « Gérer mes cookies » dans le pied de page du site, ou sur le bouton ci-dessous</li>
            <li>Modifier les préférences de votre navigateur</li>
          </ul>
          <p>
            <Button variant="outline" onClick={openCookiePreferences}>Gérer mes cookies</Button>
          </p>
          <p>
            Retirer votre accord arrête la mesure d'audience et supprime les cookies _ga et _ga_* de votre navigateur. Retirer la mesure des publicités arrête le comptage des conversions.
          </p>
          <p>
            Que vous acceptiez ou refusiez ces mesures, le site et toutes ses fonctionnalités restent pleinement accessibles.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">4. Cookies publicitaires</h2>
          <p>
            Guardiens n'utilise aucun cookie de retargeting, aucun cookie de profilage commercial et aucune personnalisation publicitaire. Le seul cookie publicitaire déposé, avec votre accord, sert à compter les inscriptions issues d'une publicité Google. Aucune donnée personnelle n'est vendue ni partagée à des fins publicitaires.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground pt-4">5. Contact</h2>
          <p>
            Pour toute question relative aux cookies : <a href="mailto:contact@guardiens.fr" className="text-primary hover:underline">contact@guardiens.fr</a>.
          </p>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};

export default Cookies;
