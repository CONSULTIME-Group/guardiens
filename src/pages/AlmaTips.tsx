/**
 * /conseils, « Les conseils d'Alma ». Lot CON1 (30/12/2026) : une page écrite, rendue par le
 * serveur, à la place de la liste de fiches chargée dans le navigateur. Textes et liens :
 * src/data/almaAdvice.ts. Les conseils de race se lisent sur les fiches de race.
 */
import type { CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import { parisDate } from "@/lib/calendarDate";
import { trackEvent } from "@/lib/analytics";
import { ADVICE_TOPICS, SEASON_ADVICE, seasonOf, type AdviceArt, type AdviceLink } from "@/data/almaAdvice";
import face from "@/assets/aquarelles/alma-tete-156.webp";

const DESCRIPTION =
  "Confier sa maison, garder, marcher, jouer, s'entraider, s'occuper d'un jardin ou d'une piscine : les conseils d'Alma et les guides qui vont avec.";
const LINK = "text-primary underline underline-offset-4 hover:text-primary/80";

/** Lien du site, fichier à télécharger ou site officiel. */
function AdviceAnchor({ link, topic, className }: { link: AdviceLink; topic: string; className?: string }) {
  const onClick = () => { void trackEvent("alma_advice_clicked", { source: "/conseils", metadata: { topic, to: link.to } }); };
  const cls = className ? `${LINK} ${className}` : LINK;
  if (/^https?:/.test(link.to)) return <a href={link.to} target="_blank" rel="noopener noreferrer" onClick={onClick} className={cls}>{link.label}</a>;
  if (/\.\w+$/.test(link.to)) return <a href={link.to} onClick={onClick} className={cls}>{link.label}</a>;
  return <Link to={link.to} onClick={onClick} className={cls}>{link.label}</Link>;
}

/** Largeur tirée des dimensions du fichier (--r) : la place est tenue avant le chargement. */
const Art = ({ art, className, eager = false }: { art: AdviceArt; className: string; eager?: boolean }) => (
  <img src={art.src} alt={art.alt} width={art.width} height={art.height} loading={eager ? "eager" : "lazy"} style={{ "--r": art.width / art.height } as CSSProperties} className={`h-auto shrink-0 dark:rounded-2xl dark:bg-[#faf8f5] dark:p-2 ${className}`} />
);

export default function AlmaTips() {
  const { user } = useAuth();
  useScrollToHash();
  // Le mois part avec la page rendue par le serveur : le navigateur affiche la même saison au premier rendu.
  const thisMonth = () => parisDate(new Date()).getMonth() + 1;
  const { data: month = thisMonth() } = useQuery({ queryKey: ["conseils-mois"], queryFn: thisMonth, staleTime: 60 * 60 * 1000 });
  const season = seasonOf(month);
  const now = SEASON_ADVICE[season];

  return (
    <>
      <PageMeta title="Les conseils d'Alma : garde, balades, jeux" description={DESCRIPTION} path="/conseils" canonical="/conseils" />
      <div className="mx-auto w-full max-w-[1120px] px-5 pb-16 pt-8 text-[17px] leading-relaxed text-foreground md:px-6 md:pt-12">
        <PageBreadcrumb items={[{ label: "Les conseils d'Alma" }]} />

        <header className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          <img src={face} alt="Alma, la chienne de Guardiens" width={112} height={112} className="h-20 w-20 rounded-full object-cover md:h-28 md:w-28" />
          <div className="min-w-0 flex-[1_1_300px]">
            <h1 className="font-heading text-[34px] font-bold leading-[1.1] md:text-[48px]">Les conseils d'Alma</h1>
            <p className="mt-3 max-w-[620px] text-[18px] text-foreground/85">
              Garder une maison, partir marcher, lancer une belote, rendre service : voici ce qui marche sur Guardiens, et les guides qui vont avec.
            </p>
          </div>
        </header>

        <nav aria-label="Sujets des conseils" className="mt-8 flex flex-wrap gap-x-6 border-y border-border py-1.5 font-medium">
          {ADVICE_TOPICS.map((t) => <a key={t.id} href={`#${t.id}`} className={`flex min-h-11 items-center ${LINK}`}>{t.nav}</a>)}
        </nav>

        {/* « #saison » : adresse déjà donnée par le bloc « À lire » de l'espace membre. */}
        <section id="saison" data-testid="conseil-saison" className="flex scroll-mt-24 flex-wrap items-center gap-x-14 gap-y-6 py-12 md:py-14">
          <Art art={now.art} eager className="w-[min(100%,380px,calc(340px*var(--r)))]" />
          <div className="min-w-0 flex-[1_1_320px]">
            <p className="font-medium text-[#8A5D3B] dark:text-foreground/80">En ce moment</p>
            <h2 className="mt-1.5 font-heading text-[28px] font-bold leading-[1.18] md:text-[36px]">{now.title}</h2>
            <p className="mt-3 max-w-[520px]">{now.text}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Button asChild size="lg">
                <Link to={now.action.to} onClick={() => { void trackEvent("alma_advice_clicked", { source: "/conseils", metadata: { topic: "saison", to: now.action.to } }); }}>{now.action.label}</Link>
              </Button>
              <AdviceAnchor link={now.more} topic="saison" className="flex min-h-11 items-center font-medium" />
            </div>
          </div>
        </section>

        {ADVICE_TOPICS.map((t) => (
          <section key={t.id} id={t.id} data-testid={`conseils-${t.id}`} className="grid scroll-mt-24 gap-7 border-t border-border py-12 md:grid-cols-[260px_minmax(0,1fr)] md:gap-16 md:py-14">
            <div className="flex items-center gap-4 md:block">
              <Art art={(season === "hiver" && t.winterArt) || t.art} className="w-[min(34vw,calc(180px*var(--r)))] md:w-[min(230px,calc(260px*var(--r)))]" />
              <h2 className="min-w-0 font-heading text-[30px] font-bold leading-[1.15] md:mt-4">{t.nav}</h2>
            </div>
            <div className="min-w-0">
              <div className="flex flex-col gap-7">
                {t.advice.map((a) => (
                  <div key={a.title}>
                    <h3 className="font-body text-[20px] font-semibold leading-snug">{a.title}</h3>
                    <p className="mt-1.5">{a.text}</p>
                    {a.action && <AdviceAnchor topic={t.id} link={{ label: a.action.label, to: (!user && a.action.visitorTo) || a.action.to }} className="inline-flex min-h-11 items-center font-medium" />}
                  </div>
                ))}
              </div>
              {t.lists?.map((l) => (
                <div key={l.title} className="mt-6 border-t border-dashed border-border pt-4">
                  <h3 className="font-body text-[18px] font-semibold">{l.title}</h3>
                  <ul className="mt-1 flex flex-wrap gap-x-9">
                    {l.links.map((x) => <li key={x.to}><AdviceAnchor link={x} topic={t.id} className="flex min-h-11 items-center" /></li>)}
                  </ul>
                </div>
              ))}
              {t.read && (
                <div className="mt-6 border-t border-dashed border-border pt-4">
                  <h3 className="font-body text-[18px] font-semibold">À lire</h3>
                  <ul className="mt-1 flex flex-wrap gap-x-9">
                    {t.read.map((x) => <li key={x.to}><AdviceAnchor link={x} topic={t.id} className="flex min-h-11 items-center" /></li>)}
                  </ul>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
