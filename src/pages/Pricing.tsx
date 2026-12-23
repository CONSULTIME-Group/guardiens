import { useEffect } from "react";
import Head from "@/components/seo/Head";
import { Link } from "@/lib/router-compat";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import PageMeta from "@/components/PageMeta";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import { trackEvent } from "@/lib/analytics";
import { FREE_AT_LEAST_UNTIL, FREE_FUTURE_ANSWER, FREE_FUTURE_QUESTION } from "@/lib/freeUntil";
import { useAuth } from "@/contexts/AuthContext";
import { homeCtaTarget, HOME_BTN_PRIMARY } from "@/components/landing/homeCta";

// Lot TAR3 (texte et date validés par Jérémie le 23/12/2026) : la page dit
// pourquoi Guardiens est gratuit, jusqu'à quand au moins, et la suite. C'est la
// seule page de référence sur la fin de la gratuité ; la FAQ et Alma la
// reprennent, le reste du site dit « Guardiens est gratuit ». Remplace TAR2.
const LETTER: string[] = [
  "Guardiens est né d'une envie simple : que les gens se rencontrent, se rendent service et partent l'esprit tranquille. Entre membres, tout s'échange en temps et en services. C'est l'esprit du site, et nous y tenons.",
  `Nous voulions d'abord construire un service dont nous soyons fiers, et parler d'argent ensuite. Guardiens est donc gratuit pour tous, ${FREE_AT_LEAST_UNTIL}.`,
  "Il y a aussi la réalité : un site comme celui-ci a un coût. L'hébergement, les emails, la sécurité, les développements, les charges, et du temps. Depuis le début, nous finançons tout nous-mêmes.",
  "Un jour, nous demanderons une contribution à la communauté. Elle servira à faire tourner le site, à l'améliorer, à créer de nouveaux services et à rémunérer celles et ceux qui le font vivre. Nous aimerions que Guardiens devienne une activité à temps plein, au moins pour l'un de nous deux : plus de temps pour vous répondre, et un site qui avance plus vite.",
  "Le moment venu, vous serez prévenus par email au moins 30 jours avant, et vous choisirez librement d'y souscrire.",
];

// Le JSON-LD FAQPage est construit depuis cette même liste : il reprend
// exactement les questions visibles.
const faqItems: Array<{ id: string; q: string; a: string }> = [
  { id: "suite", q: FREE_FUTURE_QUESTION, a: FREE_FUTURE_ANSWER },
  {
    id: "cout",
    q: "Combien coûte Guardiens ?",
    a: "Guardiens est gratuit, pour les propriétaires comme pour les gardiens : publier une annonce, postuler, échanger et s'entraider.",
  },
  {
    id: "inclus",
    q: "Que comprend Guardiens ?",
    a: "Les annonces de garde, les candidatures, la messagerie, le guide de la maison, l'accord de garde, l'entraide et les sorties entre membres.",
  },
  {
    id: "commission",
    q: "Prenez-vous une commission ?",
    a: "Aucune commission n'est prélevée sur les gardes : l'échange se fait entre membres, en temps et en services.",
  },
];

const Pricing = () => {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    trackEvent("pricing_baseline_seen", { metadata: { surface: "tarifs" } });
  }, []);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <PageMeta
        title="Tarifs : Guardiens est gratuit | Guardiens"
        description="Guardiens est gratuit, pour les propriétaires comme pour les gardiens : publier une annonce, postuler, échanger et s'entraider."
        path="/tarifs"
      />
      <Head>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Head>

      <div className="min-h-screen bg-background">
        <PublicHeader />
        <PageBreadcrumb items={[{ label: "Tarifs" }]} />

        <main id="main-content" className="max-w-3xl mx-auto px-4 min-w-0">
          <section className="py-10 md:py-14 text-center">
            <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground leading-tight mb-4">
              Guardiens est gratuit
            </h1>
            <p className="mx-auto max-w-xl font-body text-lg leading-relaxed text-foreground/80 md:text-xl">
              Pour les propriétaires comme pour les gardiens, <strong className="font-semibold text-foreground">{FREE_AT_LEAST_UNTIL}</strong>. Aucune commission sur les gardes.
            </p>
          </section>

          <section aria-labelledby="tarifs-suite" className="space-y-5 font-body text-[17px] leading-[1.7] text-foreground/85 md:text-lg">
            <h2 id="tarifs-suite" className="text-balance font-heading text-2xl font-semibold text-foreground md:text-3xl">
              Pourquoi c'est gratuit, et la suite
            </h2>
            {LETTER.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <p>
              D'ici là, profitez-en, et{" "}
              <Link to="/contact" className="text-primary underline underline-offset-4">dites-nous ce que nous pouvons améliorer</Link>.
            </p>
            <p className="pt-1 font-heading text-[22px] italic text-foreground">Jérémie et Elisa</p>
          </section>

          <section className="py-10 text-center" aria-label="Commencer">
            <Link
              to={homeCtaTarget("/sits/create", isAuthenticated)}
              onClick={() =>
                trackEvent("pricing_cta_clicked", { metadata: { cta: "publier_annonce" } })
              }
              className={HOME_BTN_PRIMARY + " min-h-12"}
            >
              Publier mon annonce de garde
            </Link>
            {!isAuthenticated && (
              <p className="mt-4">
                <Link
                  to="/inscription?role=sitter"
                  onClick={() =>
                    trackEvent("pricing_cta_clicked", { metadata: { cta: "profil_gardien" } })
                  }
                  className="inline-flex min-h-11 items-center font-body text-sm font-semibold text-primary underline underline-offset-4"
                >
                  Créer mon profil de gardien
                </Link>
              </p>
            )}
          </section>

          <section className="pb-10 md:pb-14">
            <h2 className="font-heading text-2xl md:text-3xl font-semibold mb-6">
              Questions fréquentes
            </h2>
            <Accordion type="single" collapsible defaultValue="suite" className="w-full">
              {faqItems.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger
                    onClick={() =>
                      trackEvent("pricing_faq_expanded", { metadata: { question_id: item.id } })
                    }
                    className="font-body text-left"
                  >
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="font-body text-base text-foreground/75">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <section className="pb-14 text-center">
            <p className="font-body text-sm text-foreground/60">
              Une question sur nos tarifs ?{" "}
              <Link to="/contact" className="text-primary hover:underline">
                Écrivez-nous
              </Link>
              .
            </p>
          </section>
        </main>

        <PublicFooter />
      </div>
    </>
  );
};

export default Pricing;
