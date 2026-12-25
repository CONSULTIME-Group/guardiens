/**
 * Lot ALM11 (25/12/2026, maquette https://claude.ai/artifact/LjwUAPGtyccUYqg8swAW1h,
 * « Oui ok » de Jérémie) : /commencer. Alma demande ce qu'on prépare, pose
 * trois petites questions, montre le résultat, et le compte vient en dernier.
 * Des choix à toucher, aucun appel à l'IA. Les réponses vivent dans l'adresse :
 * « Retour » du téléphone revient à la question précédente, y compris depuis
 * l'inscription. Règles et textes : src/lib/visitorPrep.ts.
 */
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import AlmaAvatar from "@/components/ai/alma/AlmaAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { trackEvent } from "@/lib/analytics";
import { parisToday } from "@/lib/almaPublish";
import { homeCtaTarget } from "@/components/landing/homeCta";
import {
  VISITOR_PREP_FLAG, VISITOR_PREP_PATH, cleanPrepCity, isPrepKind, prepDestination, prepText, prepWhat, prepWhen,
  readPrepAnswers, togglePrepWhat, writePrepAnswers, type PrepAnswers, type PrepKind,
} from "@/lib/visitorPrep";
import { cn } from "@/lib/utils";
import imgKeys from "@/assets/aquarelles/histoire-cles-360.webp";
import imgHelp from "@/assets/aquarelles/univers-entraide-320.webp";
import imgOuting from "@/assets/missions/spot-jeux-480.webp";
import imgArrival from "@/assets/aquarelles/final-arrivee-450.webp";

const IMG: Record<PrepKind, string> = { maison: imgKeys, aide: imgHelp, sortie: imgOuting };
const DOORS: ReadonlyArray<{ key: PrepKind | "garder"; label: string; text: string; img: string }> = [
  { key: "maison", label: "Je pars, qui garde la maison\u00a0?", text: "Un jardin, un chien, ou juste les clés", img: imgKeys },
  { key: "aide", label: "J'ai besoin d'un coup de main", text: "Des courses, un trajet, une étagère", img: imgHelp },
  { key: "sortie", label: "J'ai envie de sortir", text: "Une belote, une randonnée, un marché", img: imgOuting },
  { key: "garder", label: "J'aimerais garder une maison", text: "Vivre quelques jours ailleurs", img: imgArrival },
];
const COPY: Record<PrepKind, { ask: string; where: string; when: string; go: string; ready: string; next: string; keep: string }> = {
  maison: { ask: "Qu'y a-t-il à garder\u00a0?", where: "Où est la maison\u00a0?", when: "Vous partez", go: "Voir mon annonce", ready: "Votre annonce prend forme", next: "Il restera vos dates et une photo. Vous relisez tout avant de publier.", keep: "Garder mon annonce" },
  aide: { ask: "Un coup de main pour quoi\u00a0?", where: "Où\u00a0?", when: "Pour quand", go: "Voir ma demande", ready: "Votre demande est prête", next: "Vous précisez ce que vous voulez, puis vous publiez.", keep: "Garder ma demande" },
  sortie: { ask: "De quoi avez-vous envie\u00a0?", where: "Où\u00a0?", when: "Pour quand", go: "Voir ma sortie", ready: "Votre sortie est prête", next: "Vous choisissez le jour et le lieu, puis vous publiez.", keep: "Garder ma sortie" },
};
const H1 = "font-heading text-[28px] font-semibold leading-[1.2] text-foreground outline-none md:text-[38px]";
const LINK = "inline-flex min-h-[48px] items-center justify-center text-[16px] font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const MAIN_BTN = "h-[56px] w-full rounded-full text-[17px]";

function Choices({ label, options, chosen, onPick, single }: { label: string; options: ReadonlyArray<{ key: string; label: string }>; chosen: string[]; onPick: (key: string) => void; single: boolean }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-[10px]">
      {options.map((o) => {
        const on = chosen.includes(o.key);
        return (
          <button key={o.key} type="button" aria-pressed={on} onClick={() => onPick(o.key)} data-single={single || undefined}
            className={cn("min-h-[48px] rounded-full border-[1.5px] px-[18px] text-[16px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "border-primary bg-primary/10" : "border-border bg-card")}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export default function VisitorPrepPage() {
  const [liveParams] = useSearchParams();
  const { pathname } = useLocation();
  // Pendant le chargement de l'écran suivant, cette page reste montée avec l'adresse
  // d'arrivée : elle garde la sienne, sinon elle repartirait vers l'inscription sans destination.
  const own = useRef(liveParams);
  if (pathname.replace(/\/$/, "") === VISITOR_PREP_PATH) own.current = liveParams;
  const params = own.current;
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const flag = useFeatureFlag(VISITOR_PREP_FLAG);
  const rawKind = params.get("envie");
  const kind = isPrepKind(rawKind) ? rawKind : null;
  const step = !kind ? "envie" : params.get("etape") === "pret" ? "pret" : "questions";
  // La saisie garde ses espaces en cours de frappe ; l'adresse reçoit la commune nettoyée.
  const [cityInput, setCityInput] = useState(() => cleanPrepCity(params.get("ville")));
  const answers = kind ? { ...readPrepAnswers(kind, params), city: cleanPrepCity(cityInput) } : null;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    void trackEvent("visitor_prep_step", { source: VISITOR_PREP_PATH, metadata: { step, kind } });
    if (firstRender.current) { firstRender.current = false; return; }
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [step, kind]);

  // Drapeau éteint : l'inscription ordinaire. ?alma=1 garde l'écran pour l'essai.
  const trial = params.get("alma") === "1";
  if (!flag.loading && !flag.enabled && !trial) return <Navigate to="/inscription" replace />;

  const url = (next: { kind: PrepKind | null; ready?: boolean; answers?: PrepAnswers }) => {
    const p = new URLSearchParams();
    if (trial) p.set("alma", "1");
    if (next.kind) p.set("envie", next.kind);
    if (next.answers) writePrepAnswers(p, next.answers);
    if (next.ready) p.set("etape", "pret");
    const q = p.toString();
    return q ? `${VISITOR_PREP_PATH}?${q}` : VISITOR_PREP_PATH;
  };
  const update = (a: PrepAnswers) => { if (kind) navigate(url({ kind, answers: a }), { replace: true, keepScroll: true }); };
  const text = kind && answers ? prepText(kind, answers) : null;
  const copy = kind ? COPY[kind] : null;
  const target = kind && answers ? homeCtaTarget(prepDestination(kind, answers), isAuthenticated) : "";

  const preview = kind && text ? (
    <article className="overflow-hidden rounded-[20px] border border-border bg-card" data-testid="prep-preview">
      <div className="flex justify-center bg-muted/60 p-4"><img src={IMG[kind]} alt="" width={320} height={320} className="h-[150px] w-auto object-contain md:h-[210px]" /></div>
      <div className="flex flex-col gap-2 px-5 pb-5 pt-[18px] md:px-7 md:pb-7">
        <h2 className="break-words font-heading text-[21px] font-semibold leading-[1.25] text-foreground md:text-[26px]">{text.title}</h2>
        <p className="text-[16px] leading-[1.5] text-foreground/85 md:text-[17px]">{text.text}</p>
      </div>
    </article>
  ) : null;

  return (
    <div className="flex min-h-screen min-w-0 flex-col bg-background" data-testid="visitor-prep">
      <PageMeta title="Alma prépare votre annonce | Guardiens" description="Une maison à garder, un coup de main, une sortie : dites ce qu'il vous faut, Alma prépare." path={VISITOR_PREP_PATH} noindex />
      <header className="border-b border-border bg-secondary/10">
        <div className="mx-auto flex w-full max-w-[1120px] items-center gap-[14px] px-5 py-[14px]">
          <span className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-primary/10"><AlmaAvatar size={40} mood="gentle" aria-hidden={true} /></span>
          <div className="min-w-0 flex-1">
            <p className="font-heading text-[19px] font-semibold text-foreground">{step === "envie" ? "Bonjour, moi c'est Alma" : "Alma"}</p>
            <p className="text-[15px] text-muted-foreground">{step === "envie" ? "Je prépare, vous décidez" : step === "questions" ? "Trois petites questions" : "Rien ne part sans vous"}</p>
          </div>
          {step === "envie"
            ? <Link to="/" className={LINK}>Accueil</Link>
            : <Link to={step === "pret" && answers ? url({ kind, answers }) : url({ kind: null })} className={LINK}>Retour</Link>}
        </div>
      </header>

      <main id="main-content" className="mx-auto flex w-full min-w-0 max-w-[1120px] flex-1 flex-col px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-6 md:pt-11">
        {step === "envie" && (
          <div className="mx-auto flex w-full max-w-[620px] flex-1 flex-col gap-[14px]">
            <h1 ref={headingRef} tabIndex={-1} className={H1}>Qu'est-ce qu'on prépare&nbsp;?</h1>
            <ul>
              {DOORS.map((d) => (
                <li key={d.key} className="border-b border-border">
                  <Link
                    to={d.key === "garder" ? "/annonces" : url({ kind: d.key })}
                    onClick={() => { setCityInput(""); void trackEvent("visitor_prep_door", { source: VISITOR_PREP_PATH, metadata: { door: d.key } }); }}
                    className="flex items-center gap-4 py-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <img src={d.img} alt="" width={92} height={80} className="h-[80px] w-[92px] shrink-0 object-contain" />
                    <span className="min-w-0">
                      <span className="block text-[18px] font-semibold leading-[1.25] text-foreground">{d.label}</span>
                      <span className="mt-1 block text-[15px] leading-[1.4] text-muted-foreground">{d.text}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/login" className={LINK}>J'ai déjà un compte</Link>
          </div>
        )}

        {step === "questions" && kind && answers && copy && (
          <div className="grid min-w-0 flex-1 gap-[72px] md:grid-cols-2">
            <form className="flex min-w-0 flex-col gap-[18px]" onSubmit={(e) => { e.preventDefault(); navigate(url({ kind, answers, ready: true })); }}>
              <h1 ref={headingRef} tabIndex={-1} className={H1}>{copy.ask}</h1>
              <Choices label={copy.ask} options={prepWhat(kind)} chosen={answers.what} single={kind !== "maison"} onPick={(k) => update({ ...answers, what: togglePrepWhat(kind, answers.what, k) })} />
              <label className="flex flex-col gap-2 text-[16px] font-semibold text-foreground">
                {copy.where}
                <Input value={cityInput} maxLength={50} autoComplete="address-level2" placeholder="Votre ville" className="h-[52px] rounded-[14px] bg-card text-[17px] font-normal"
                  onChange={(e) => { setCityInput(e.target.value); update({ ...answers, city: cleanPrepCity(e.target.value) }); }} />
              </label>
              <p className="text-[16px] font-semibold text-foreground">{copy.when}</p>
              <Choices label={copy.when} options={prepWhen(kind, parisToday())} chosen={answers.when ? [answers.when] : []} single onPick={(k) => update({ ...answers, when: k })} />
              <Button type="submit" className={cn(MAIN_BTN, "mt-2 md:mt-4")}>{copy.go}</Button>
            </form>
            <div className="hidden min-w-0 md:block">{preview}</div>
          </div>
        )}

        {step === "pret" && kind && answers && copy && (
          <div className="mx-auto flex w-full max-w-[620px] flex-1 flex-col gap-[18px]">
            <h1 ref={headingRef} tabIndex={-1} className={H1}>{copy.ready}</h1>
            {preview}
            <p className="text-[16px] leading-[1.5] text-foreground/85">{copy.next}</p>
            <div className="flex flex-col gap-1">
              <Button asChild className={MAIN_BTN}>
                <Link to={target} onClick={() => { void trackEvent("visitor_prep_kept", { source: VISITOR_PREP_PATH, metadata: { kind, what: answers.what, when: answers.when, has_city: !!answers.city } }); }}>{copy.keep}</Link>
              </Button>
              <Link to={url({ kind, answers })} className={LINK}>Changer mes réponses</Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
