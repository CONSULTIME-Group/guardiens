import { Link, useNavigate } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import PageMeta from "@/components/PageMeta";
import PublicHeader from "@/components/layout/PublicHeader";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import PublicFooter from "@/components/layout/PublicFooter";
import { supabase } from "@/integrations/supabase/client";
import { getAffinityThresholds } from "@/lib/affinityScore";
import PressQuote from "@/components/shared/PressQuote";
import { SITE_URL } from "@/data/siteConstants";
import { SITE_DEFINITION } from "@/data/siteDefinition";

const CRITERIA_WORDS = ["zéro", "un", "deux", "trois", "quatre", "cinq"];

/**
 * Seuils d'affichage du score d'affinité, pilotés en base (feature_flags).
 * Repli sur les valeurs par défaut du moteur si la lecture échoue.
 */
function useAffinityThresholdsDisplay() {
  const fallback = getAffinityThresholds();
  const { data } = useQuery({
    queryKey: ["affinity-thresholds-public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("feature_flags")
        .select("key, value_int, enabled")
        .in("key", ["affinity_min_common_criteria", "affinity_min_score_percent"]);
      if (error) throw error;
      const out = { ...fallback };
      for (const row of (data ?? []) as { key: string; value_int: number | null; enabled: boolean | null }[]) {
        if (row.enabled === false || row.value_int == null) continue;
        if (row.key === "affinity_min_common_criteria") out.minCommonCriteria = row.value_int;
        if (row.key === "affinity_min_score_percent") out.minScorePercent = row.value_int;
      }
      return out;
    },
    staleTime: 10 * 60 * 1000,
  });
  return data ?? fallback;
}

/** Lot IA1 : la page se relie à l'Organization décrite sur l'accueil. */
const ABOUT_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITE_URL}/a-propos#webpage`,
  url: `${SITE_URL}/a-propos`,
  name: "À propos de Guardiens",
  description: SITE_DEFINITION,
  inLanguage: "fr-FR",
  about: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Guardiens", url: SITE_URL },
};

const About = () => {
  const gradesOpen = useFeatureFlag("keys_enabled").enabled === true;
  const navigate = useNavigate();
  const { t } = useTranslation();
  const thresholds = useAffinityThresholdsDisplay();
  const criteriaCount = thresholds.minCommonCriteria;
  const criteriaLabel = CRITERIA_WORDS[criteriaCount] ?? String(criteriaCount);
  // « un » impose l'élision (« d'un »), et le singulier vaut pour 0 et 1.
  const criteriaPhrase =
    criteriaCount === 1
      ? "d'un critère comparable"
      : `de ${criteriaLabel} ${criteriaCount === 0 ? "critère comparable" : "critères comparables"}`;


  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageMeta
        title={t("about.meta_title")}
        description={t("about.meta_description")}
        path="/a-propos"
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_JSON_LD) }} />
      <PublicHeader />

      <main id="main-content" className="px-6 md:px-12 py-8 md:py-16 max-w-3xl mx-auto">

        <h1 className="font-heading text-2xl md:text-4xl font-bold mb-5 md:mb-8">{t("about.title")}</h1>

        <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
          <p>
            Guardiens est né entre deux promenades de chiens, dans un appartement lyonnais qui sentait la croquette, avec un chat sur le canapé et un border collie sous la table.
          </p>

          <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground pt-4">Le retour d'Argentine</h2>
          <p>
            En 2021, nous rentrons d'Argentine. Elisa a du temps, et elle adore les animaux.
          </p>
          <p>
            Elle commence par des <strong className="text-foreground">promenades de chiens</strong> dans le quartier : une personne qui part au travail, une autre qui se remet d'une opération. Le bouche-à-oreille fait le reste.
          </p>

          <blockquote className="border-l-4 border-primary bg-primary/5 rounded-r-lg py-3 px-5 not-italic text-foreground/80">
            « Au début, c'était juste rendre service. Promener le chien d'une personne du quartier le matin. Puis elle en a parlé à une amie, qui en a parlé à sa sœur… », Elisa
          </blockquote>

          <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground pt-4">Du quartier à toute la France</h2>
          <p>
            Les demandes se multiplient : des <strong className="text-foreground">gardes à la maison</strong>, puis des animaux accueillis chez nous. Un jour, une propriétaire nous propose de garder ses animaux <strong className="text-foreground">chez elle</strong>, pendant ses vacances. C'est notre premier house-sitting, et nous adorons.
          </p>
          <p>
            Ensuite, tout s'enchaîne : le <strong className="text-foreground">département</strong>, la <strong className="text-foreground">région</strong>, puis <strong className="text-foreground">la France entière</strong>, avec des chalets en montagne, des maisons en bord de mer, des fermes pleines de poules et de chèvres, des pavillons de banlieue et des labradors très affectueux.
          </p>

          <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground pt-4">Aujourd'hui</h2>
          <p>
            Nous bougeons moins qu'avant, et nous <strong className="text-foreground">recevons des animaux chez nous</strong> chaque semaine. C'est devenu un mode de vie, et surtout une communauté informelle qui repose sur un principe : la confiance entre gens du coin.
          </p>

          <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground pt-4">Pourquoi Guardiens</h2>
          <p>
            Cette communauté restait invisible. Guardiens est né d'un souhait simple : que les gens du coin puissent se faire confiance et s'entraider, comme Elisa le fait depuis 2021. C'est un <strong className="text-foreground">réseau local de confiance</strong>, basé à Lyon et ouvert à toute la France.
          </p>

          <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground pt-4">Ce qu'on fait sur Guardiens</h2>
          <p>
            Tout a commencé par la garde, et beaucoup arrivent encore par elle. Mais Elisa, au début, promenait simplement le chien d'une personne qui se remettait d'une opération. Un service rendu, puis un café, puis une clé confiée.
          </p>
          <p>
            C'est ce chemin qu'on a voulu garder. On vient pour <Link to="/house-sitting" className="font-semibold text-primary underline underline-offset-4">faire garder sa maison</Link>, et l'on revient pour <Link to="/petites-missions" className="font-semibold text-primary underline underline-offset-4">une étagère à monter</Link>, <Link to="/sorties" className="font-semibold text-primary underline underline-offset-4">une belote ou une randonnée</Link>. On peut aussi donner un samedi à <Link to="/associations" className="font-semibold text-primary underline underline-offset-4">une association</Link>, ou regarder <Link to="/guides" className="font-semibold text-primary underline underline-offset-4">où emmener son chien</Link> dans une ville qu'on découvre.
          </p>
          <p>
            Et il y a Alma, notre petite chienne à l'aquarelle. Elle connaît le site par cœur, elle répond aux questions des membres et prépare avec eux une annonce ou une sortie. <Link to="/conseils" className="font-semibold text-primary underline underline-offset-4">Ses conseils</Link> sont ouverts à tous.
          </p>

          <PressQuote className="my-2" />

          <h2 id="affinite" className="font-heading text-xl md:text-2xl font-bold text-foreground pt-4 scroll-mt-24">Le score d'affinité, né de notre expérience</h2>
          <p>
            Nos gardes nous ont appris l'essentiel : une garde réussie tient à la bonne rencontre entre un gardien et une maison, ses animaux, son rythme. C'est de là que vient le score d'affinité : à chaque candidature, Guardiens le calcule entre le propriétaire et le gardien, et publie ici comment.
          </p>
          <p>
            Le score rapproche l'expérience du gardien et la maison : les animaux d'abord (c'est ce qui pèse le plus dans une garde réussie), puis leurs besoins particuliers (médicaments, animal senior), la présence attendue pendant la garde, le rythme de vie, les langues, les centres d'intérêt et l'ambiance.
          </p>
          <p>
            Chaque gardien reçoit son score et tous restent visibles : le propriétaire voit le détail et choisit. Le chiffre s'affiche à partir {criteriaPhrase}, et dès {thresholds.minScorePercent} % Alma recommande le gardien. Les alertes respectent ce que le gardien a indiqué (allergie, espèces, enfants ou animaux présents dans la maison).
          </p>
          <p className="text-sm text-foreground/60 italic">
            La règle est publique : vous voyez le détail, vous décidez.
          </p>
          {gradesOpen && (
            <p>
              Les gestes entre membres comptent aussi : <Link to="/grades" className="font-semibold text-primary underline underline-offset-4">les grades Guardiens</Link> racontent ce que chacun a déjà fait.
            </p>
          )}

          <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground pt-4">Rejoindre Guardiens</h2>
          <p>
            Guardiens est gratuit. Publiez une annonce, répondez à un coup de main, proposez une sortie.
          </p>
          <div className="flex flex-wrap gap-3 not-prose">
            <Button onClick={() => navigate("/sits/create")}>Publier une annonce</Button>
            <Button variant="outline" onClick={() => navigate("/inscription")}>Devenir gardien</Button>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export default About;
