/**
 * Lot ENQ1 (22/12/2026) : « La grande enquête des premiers membres ».
 * Fenêtre ouverte à un membre qui revient, sur toutes ses pages sauf les
 * pages calmes (surveyRoute, lot ENQ1c), jusqu'au 10 janvier 2027. « Plus tard » ou la croix la rangent jusqu'à la prochaine
 * connexion (clé de session). Chaque réponse part en base au toucher
 * (member_survey_answer) : le membre qui ferme reprend où il s'était arrêté.
 * Site publié avant la migration : member_survey_context échoue, rien ne
 * s'affiche.
 * Textes et règles : src/lib/memberSurvey.ts.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { TRUSTPILOT_REVIEW_URL } from "@/lib/constants";
import { isReturningMember } from "@/lib/returningMember";
import { formatFirstName } from "@/lib/formatFirstName";
import { pinceauProps } from "@/lib/lookPreview";
import { Button } from "@/components/ui/button";
import { SurveySocials } from "@/components/survey/SurveySocials";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  OTHER_CHOICE,
  OTHER_LABEL,
  OTHER_MAX,
  SURVEY_COPY,
  SURVEY_DONE_KEY,
  SURVEY_ID,
  SURVEY_LATER_KEY,
  WORD_MAX,
  firstUnanswered,
  progressLabel,
  surveyIsOpen,
  surveyQuestions,
  surveyRoute,
  surveySettled,
  themeLine,
  welcomeChip,
  welcomeLead,
  welcomeTitle,
  writeSurveyFlag,
  type SurveyAnswers,
  type SurveyQuestion,
  type SurveyRole,
} from "@/lib/memberSurvey";

const portraitJeremie = new URL("../../assets/auteur-jeremie-224.webp", import.meta.url).href;
const portraitElisa = new URL("../../assets/auteur-elisa-224.webp", import.meta.url).href;
const PHOTO_PORTRAIT = "/enquete/noel-portrait.webp";
const PHOTO_LARGE = "/enquete/noel-large.webp";
const PHOTO_ALT = "Un soir de Noël devant une maison en pierre illuminée, des amis autour d'une table, un golden retriever coiffé d'un bonnet de Noël et un chat";
const LETTER = "/saison/vides/hiver-lettre-640.webp";
const SAGE = "/look/pinceau-sauge-hiver.webp";
const OPEN_DELAY_MS = 1500;
const NEXT_DELAY_MS = 380;

interface SurveyContext {
  open: boolean;
  role: SurveyRole | null;
  rank: number;
  total: number;
  answers: SurveyAnswers;
  completed_at: string | null;
}

type Step = "welcome" | "merci" | number;

/** Nouvel essai tant que le membre écrit, regarde une autre fenêtre ou un autre onglet. */
const RETRY_DELAY_MS = 3000;

function memberIsBusy(): boolean {
  if (document.visibilityState !== "visible") return true;
  const el = document.activeElement as HTMLElement | null;
  if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return true;
  return !!document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [aria-modal="true"]');
}

function Dots({ index, count }: { index: number; count: number }) {
  return (
    <div role="img" aria-label={`Question ${index + 1} sur ${count}`} className="flex items-center gap-[9px]">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={
            i < index
              ? "h-[9px] w-[9px] rounded-full bg-primary"
              : i === index
                ? "h-[13px] w-[13px] rounded-full border-[3px] border-[#9A6A44] bg-white"
                : "h-[9px] w-[9px] rounded-full bg-[#E0D8CC]"
          }
        />
      ))}
    </div>
  );
}

function Seal({ size }: { size: number }) {
  const k = size / 168;
  return (
    <div
      role="img"
      aria-label={`Écusson ${SURVEY_COPY.badgeName}`}
      className="shrink-0 rounded-full border-[1.5px] border-[#9A6A44] bg-white"
      style={{ width: size, height: size, padding: Math.round(6 * k) }}
    >
      <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 rounded-full border border-dashed border-[#9A6A44] text-center">
        <span className="font-semibold uppercase tracking-[0.12em] text-[#8A5D3B]" style={{ fontSize: Math.max(8, Math.round(11 * k)) }}>Membre de la</span>
        <span className="font-heading italic leading-[1.08] text-foreground" style={{ fontSize: Math.round(23 * k) }}>première<br />année</span>
        <span className="font-medium tracking-[0.06em] text-[#8A5D3B]" style={{ fontSize: Math.max(8, Math.round(12 * k)) }}>2026 · 2027</span>
      </div>
    </div>
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={SURVEY_COPY.close}
      data-testid="survey-close"
      className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-full text-[#453F38] hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 4l10 10M14 4L4 14" /></svg>
    </button>
  );
}

const LINK_CLASS =
  "inline-flex min-h-11 items-center rounded-full px-1.5 text-[15px] font-medium text-[#453F38] underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

function Signature() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex">
        <img src={portraitJeremie} alt="Portrait de Jérémie" width={44} height={44} className="h-11 w-11 rounded-full border-2 border-[#FAF8F5] object-cover" />
        <img src={portraitElisa} alt="Portrait d'Elisa" width={44} height={44} className="-ml-3 h-11 w-11 rounded-full border-2 border-[#FAF8F5] object-cover" />
      </div>
      <span className="font-heading text-[19px] italic text-foreground">{SURVEY_COPY.signature}</span>
    </div>
  );
}

export default function MemberSurvey({ paused = false, onActiveChange }: { paused?: boolean; onActiveChange?: (active: boolean) => void }) {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  const userId = user?.id ?? null;
  const firstName = formatFirstName(user?.firstName);
  const [ctx, setCtx] = useState<SurveyContext | null>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("welcome");
  const [answers, setAnswers] = useState<SurveyAnswers>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [otherOpen, setOtherOpen] = useState(false);
  const [otherText, setOtherText] = useState("");
  const [wordOpen, setWordOpen] = useState(false);
  const [word, setWord] = useState("");
  const [wordSent, setWordSent] = useState(false);
  const [decided, setDecided] = useState(false);
  const checkedRef = useRef<string | null>(null);
  const shownRef = useRef(false);

  const onRoute = surveyRoute(pathname, search);
  const eligible = !!userId && !paused && onRoute && surveyIsOpen();

  useEffect(() => {
    if (!eligible || !userId || checkedRef.current === userId || surveySettled()) return;
    let cancelled = false;
    let timer = 0;
    const attempt = () => {
      if (cancelled) return;
      if (memberIsBusy()) { timer = window.setTimeout(attempt, RETRY_DELAY_MS); return; }
      void (async () => {
        const { data: sessionData } = await supabase.auth.getSession();
        const authUser = sessionData?.session?.user;
        if (cancelled) return;
        checkedRef.current = userId;
        // Un nouveau compte la découvre à sa première reconnexion, jamais pendant son inscription.
        if (!authUser || authUser.id !== userId
          || !isReturningMember({ createdAt: authUser.created_at, lastSignInAt: authUser.last_sign_in_at })) { setDecided(true); return; }
        const { data, error: ctxError } = await supabase.rpc("member_survey_context" as never, { p_survey: SURVEY_ID } as never);
        if (cancelled) return;
        setDecided(true);
        if (ctxError || !data) return;
        const context = data as unknown as SurveyContext;
        if (context.completed_at) writeSurveyFlag(SURVEY_DONE_KEY);
        if (!context.open || context.completed_at) return;
        setCtx(context);
        setAnswers(context.answers ?? {});
        setStep("welcome");
        setOpen(true);
      })();
    };
    timer = window.setTimeout(attempt, OPEN_DELAY_MS);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [eligible, userId]);

  const visible = open && !!ctx && !paused && onRoute;

  // Tant que l'enquête n'a pas décidé si elle s'ouvre, les autres fenêtres de l'accueil attendent.
  const holding = visible || (eligible && !decided && !surveySettled());
  useEffect(() => { onActiveChange?.(holding); }, [holding, onActiveChange]);

  useEffect(() => {
    if (visible && !shownRef.current) {
      shownRef.current = true;
      void trackEvent("member_survey_shown", { metadata: { resumed: Object.keys(ctx?.answers ?? {}).length > 0, path: pathname } });
    }
  }, [visible, ctx, pathname]);

  const role = ctx?.role ?? null;
  const questions = useMemo(() => surveyQuestions(role, answers), [role, answers]);
  const started = Object.keys(answers).length > 0;

  const leave = useCallback((action: "plus_tard" | "croix" | "fin") => {
    writeSurveyFlag(SURVEY_LATER_KEY);
    if (action !== "fin") {
      void trackEvent("member_survey_later", { metadata: { action, step: typeof step === "number" ? step + 1 : step } });
    }
    setOpen(false);
  }, [step]);

  const finish = useCallback(async () => {
    setStep("merci");
    void trackEvent("member_survey_completed", { metadata: { questions: questions.length } });
    await supabase.rpc("member_survey_complete" as never, { p_survey: SURVEY_ID, p_word: null } as never).then(() => undefined, () => undefined);
  }, [questions.length]);

  const goTo = useCallback((index: number, list: SurveyQuestion[]) => {
    setOtherOpen(false);
    setOtherText("");
    setError(false);
    if (index >= list.length) { void finish(); return; }
    setStep(index);
  }, [finish]);

  const answer = useCallback(async (question: SurveyQuestion, index: number, choice: string, other: string | null) => {
    if (busy) return;
    setBusy(choice);
    setError(false);
    const { error: saveError } = await supabase.rpc("member_survey_answer" as never, {
      p_survey: SURVEY_ID, p_question: question.code, p_choice: choice, p_other: other,
    } as never);
    if (saveError) {
      setBusy(null);
      setError(true);
      return;
    }
    const next = { ...answers, [question.code]: { choice, other } };
    setAnswers(next);
    void trackEvent("member_survey_answered", { metadata: { question: question.code, choice, index: index + 1 } });
    const list = surveyQuestions(role, next);
    const nextIndex = list.findIndex((q) => q.code === question.code) + 1;
    window.setTimeout(() => { setBusy(null); goTo(nextIndex, list); }, NEXT_DELAY_MS);
  }, [answers, busy, goTo, role]);

  if (!ctx) return null;

  const start = () => {
    void trackEvent("member_survey_started", { metadata: { resumed: started } });
    goTo(firstUnanswered(questions, answers), questions);
  };

  const openReview = () => {
    void trackEvent("member_survey_trustpilot_clicked", { metadata: { source: "merci" } });
    // L'avis donné ici range aussi l'invitation de l'accueil (lot TRU3) : une seule demande.
    if (userId) {
      const now = new Date().toISOString();
      void supabase
        .from("google_review_prompts" as never)
        .upsert({ user_id: userId, action: "review", acted_at: now } as never, { onConflict: "user_id" })
        .then(() => undefined, () => undefined);
    }
    window.open(TRUSTPILOT_REVIEW_URL, "_blank", "noopener,noreferrer");
  };

  const sendWord = async () => {
    const text = word.trim();
    if (!text) return;
    await supabase.rpc("member_survey_complete" as never, { p_survey: SURVEY_ID, p_word: text.slice(0, WORD_MAX) } as never).then(() => undefined, () => undefined);
    setWordSent(true);
    setWordOpen(false);
  };

  const [leadA, leadB] = welcomeLead(ctx.total);
  const question = typeof step === "number" ? questions[step] : null;
  const current = question ? answers[question.code] : undefined;

  return (
    <Dialog open={visible} onOpenChange={(o) => { if (!o) leave(step === "merci" ? "fin" : "croix"); }}>
      <DialogContent
        data-testid="member-survey"
        onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement | null)?.focus?.({ preventScroll: true }); }}
        tabIndex={-1}
        className="h-[100dvh] max-h-[100dvh] w-full max-w-none gap-0 outline-none focus:outline-none focus-visible:outline-none overflow-y-auto border-0 bg-[#FAF8F5] p-0 text-foreground sm:rounded-none md:h-auto md:max-h-[92vh] md:max-w-[1040px] md:rounded-[24px] [&>button]:hidden"
      >
        {step === "welcome" && (
          <div className="flex min-h-full flex-col md:grid md:min-h-[620px] md:grid-cols-2" data-testid="survey-welcome">
            <div className="relative h-[230px] shrink-0 overflow-hidden md:order-2 md:m-5 md:ml-0 md:h-auto md:rounded-[20px]">
              <picture>
                <source media="(min-width: 768px)" srcSet={PHOTO_LARGE} />
                <img src={PHOTO_PORTRAIT} alt={PHOTO_ALT} width={1088} height={640} className="h-full w-full object-cover md:object-[86%_50%]" />
              </picture>
              <div aria-hidden="true" className="absolute inset-0 bg-[rgba(29,27,22,0.16)]" />
              <p className="absolute left-4 top-3.5 rounded-full bg-white/90 px-3.5 py-1.5 text-[14px] font-semibold text-foreground" data-testid="survey-chip">
                {welcomeChip(firstName, ctx.rank, ctx.total)}
              </p>
            </div>
            <div className="flex flex-1 flex-col gap-3 px-6 pb-4 pt-4 md:order-1 md:justify-center md:gap-4 md:px-12 md:py-10">
              <DialogTitle className="font-heading text-[27px] font-semibold leading-[1.2] md:text-[36px] md:leading-[1.15]" data-testid="survey-title">
                {welcomeTitle(firstName)}
              </DialogTitle>
              <DialogDescription asChild>
                <div className="flex flex-col gap-2 text-[16px] leading-[1.45] text-[#453F38] md:text-[17px]">
                  <p>{leadA}</p>
                  <p>{leadB}</p>
                </div>
              </DialogDescription>
              <div className="flex flex-col gap-0.5 rounded-[14px] bg-[#E6EFE9] px-3.5 py-2.5 text-[#235741]">
                <span className="text-[15px] font-semibold">{SURVEY_COPY.boxTitle}</span>
                <span className="text-[14.5px]">{SURVEY_COPY.boxLine(questions.length)}</span>
              </div>
              <div className="mt-auto flex flex-col gap-1 md:mt-1 md:gap-3" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
                <div className="flex items-center justify-between gap-3">
                  <Signature />
                  <button type="button" onClick={() => leave("plus_tard")} className={LINK_CLASS} data-testid="survey-later">{SURVEY_COPY.later}</button>
                </div>
                <Button type="button" size="lg" onClick={start} className="w-full md:w-[320px]" data-testid="survey-start" {...pinceauProps(started ? SURVEY_COPY.resume : SURVEY_COPY.start)}>
                  {started ? SURVEY_COPY.resume : SURVEY_COPY.start}
                </Button>
              </div>
            </div>
          </div>
        )}

        {question && typeof step === "number" && (
          <div className="flex min-h-full flex-col gap-3 px-6 pb-3 pt-2.5 md:min-h-[620px] md:gap-5 md:px-12 md:py-8" data-testid="survey-question" data-question={question.code}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Dots index={step} count={questions.length} />
                <span className="font-heading text-[17px] italic text-[#8A5D3B]" data-testid="survey-progress">{progressLabel(step, questions.length)}</span>
              </div>
              <CloseButton onClick={() => leave("croix")} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3 md:grid md:grid-cols-2 md:items-center md:gap-14">
              <div className="flex min-w-0 flex-col gap-3 md:gap-4">
                <div className="flex items-center gap-3.5 md:flex-col md:items-start">
                  <img src={question.art} alt="" width={96} height={90} className="h-[90px] w-[96px] shrink-0 object-contain md:h-[200px] md:w-[210px] md:object-left" />
                  <p className="flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#8A5D3B]">
                    <span aria-hidden="true" className="h-px w-5 bg-[#8A5D3B]" />
                    {themeLine(firstName, question.theme)}
                  </p>
                </div>
                <DialogTitle className="font-heading text-[23px] font-semibold leading-[1.24] md:text-[34px] md:leading-[1.18]" data-testid="survey-question-title">
                  {question.title}
                </DialogTitle>
                <DialogDescription className="font-heading text-[18px] italic leading-snug text-[#8A5D3B] md:text-[21px]">
                  {question.note}
                </DialogDescription>
              </div>
              <div className="flex min-w-0 flex-col gap-2.5">
                <div className="flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-[#E9E2D8] bg-white">
                  {question.choices.map((choice, i) => {
                    const on = (busy ?? current?.choice) === choice.code;
                    return (
                      <button
                        key={choice.code}
                        type="button"
                        disabled={!!busy}
                        aria-pressed={on}
                        onClick={() => void answer(question, step, choice.code, null)}
                        data-testid={`survey-choice-${choice.code}`}
                        className={`flex min-h-[52px] items-center gap-3 px-4 py-2 text-left text-[16px] leading-[1.3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary md:min-h-[58px] md:text-[17px] ${i > 0 ? "border-t border-[#F0EAE0]" : ""} ${on ? "font-semibold text-[#1D3D2E]" : "text-foreground hover:bg-[#FBF8F2]"}`}
                        style={on ? { backgroundImage: `url(${SAGE})`, backgroundSize: "100% 100%", backgroundRepeat: "no-repeat" } : undefined}
                      >
                        <span
                          aria-hidden="true"
                          className={on
                            ? "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-primary"
                            : "h-[22px] w-[22px] shrink-0 rounded-full border-[1.5px] border-[#B9AE9E]"}
                        >
                          {on && (
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 6.5l2.5 2.5 4.5-5.5" /></svg>
                          )}
                        </span>
                        <span>{choice.label}</span>
                      </button>
                    );
                  })}
                  {!otherOpen ? (
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => { setOtherOpen(true); setOtherText(current?.choice === OTHER_CHOICE ? current.other ?? "" : ""); }}
                      data-testid="survey-other"
                      className="flex min-h-[52px] items-center gap-3 border-t border-[#F0EAE0] bg-[#FBF6EC] px-4 py-2 text-left text-[16px] leading-[1.3] text-[#453F38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary md:min-h-[58px] md:text-[17px]"
                    >
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#8A5D3B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="M4 18l1-4L15.5 3.5a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L8 17l-4 1z" /><path d="M13.5 5.5l3 3" /></svg>
                      <span>{OTHER_LABEL}{current?.choice === OTHER_CHOICE && current.other ? ` : ${current.other}` : ""}</span>
                    </button>
                  ) : (
                    <form
                      className="flex flex-col gap-2 border-t border-[#D5E2DA] bg-[#EFF4F0] px-4 pb-3.5 pt-3"
                      onSubmit={(e) => { e.preventDefault(); const text = otherText.trim(); if (text) void answer(question, step, OTHER_CHOICE, text.slice(0, OTHER_MAX)); }}
                    >
                      <label htmlFor="survey-other-input" className="text-[15px] font-semibold text-[#235741]">{OTHER_LABEL}</label>
                      <div className="flex gap-2">
                        <input
                          id="survey-other-input"
                          type="text"
                          size={1}
                          autoFocus
                          maxLength={OTHER_MAX}
                          value={otherText}
                          onChange={(e) => setOtherText(e.target.value)}
                          placeholder={SURVEY_COPY.otherPlaceholder}
                          data-testid="survey-other-input"
                          className="h-[46px] min-w-0 flex-1 rounded-[12px] border border-[#B4C4BB] bg-white px-3 text-[16px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        />
                        <button type="submit" disabled={!otherText.trim() || !!busy} data-testid="survey-other-send" className="h-[46px] rounded-full bg-primary px-4 text-[15px] font-semibold text-primary-foreground disabled:opacity-50">
                          {SURVEY_COPY.otherSend}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
                {error && <p role="alert" className="text-[15px] text-[#8A3B2B]" data-testid="survey-error">{SURVEY_COPY.saveError}</p>}
                <div className="mt-auto md:mt-0">
                  {step > 0 && (
                    <button type="button" disabled={!!busy} onClick={() => goTo(step - 1, questions)} className={LINK_CLASS} data-testid="survey-previous">
                      {SURVEY_COPY.previous}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === "merci" && (
          <div className="flex min-h-full flex-col gap-3 px-6 pb-4 pt-5 md:grid md:min-h-[620px] md:grid-cols-2 md:items-center md:gap-14 md:px-12 md:py-10" data-testid="survey-thanks">
            <div className="flex items-center justify-center gap-4 md:flex-col md:gap-5">
              <img src={LETTER} alt="" width={150} height={124} className="h-[124px] w-[150px] object-contain md:h-[260px] md:w-[300px]" />
              <Seal size={132} />
            </div>
            <div className="flex flex-1 flex-col gap-3 md:gap-4">
              <DialogTitle className="text-center font-heading text-[27px] font-semibold leading-[1.2] md:text-left md:text-[38px] md:leading-[1.16]" data-testid="survey-thanks-title">
                {SURVEY_COPY.thanksTitle(firstName)}
              </DialogTitle>
              <DialogDescription className="text-center text-[16px] leading-[1.45] text-[#453F38] md:text-left md:text-[18px]">
                {SURVEY_COPY.badgeLead} <strong className="font-semibold text-foreground">{SURVEY_COPY.badgeName}</strong>. {SURVEY_COPY.badgeTail}
              </DialogDescription>
              <div className="flex flex-col gap-2 rounded-[20px] border border-[#E9E2D8] bg-white px-[18px] pb-4 pt-3.5" data-testid="survey-review">
                <p className="font-heading text-[21px] italic leading-tight text-[#8A5D3B] md:text-[24px]">{SURVEY_COPY.reviewTitle}</p>
                <p className="text-[16px] leading-[1.45] text-[#453F38]">{SURVEY_COPY.reviewBody}</p>
                <Button type="button" size="lg" onClick={openReview} className="w-full md:w-[320px]" data-testid="survey-review-cta" {...pinceauProps(SURVEY_COPY.reviewCta)}>
                  {SURVEY_COPY.reviewCta}
                </Button>
              </div>
              <button
                type="button"
                onClick={() => leave("fin")}
                data-testid="survey-back"
                className="h-12 w-full rounded-full border-[1.5px] border-primary text-[16px] font-semibold text-[#235741] hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:w-[260px]"
              >
                {SURVEY_COPY.back}
              </button>
              <SurveySocials source="membre" />
              {wordOpen ? (
                <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); void sendWord(); }}>
                  <label htmlFor="survey-word" className="text-[15px] font-semibold">{SURVEY_COPY.word}</label>
                  <textarea
                    id="survey-word"
                    rows={2}
                    autoFocus
                    maxLength={WORD_MAX}
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                    placeholder={SURVEY_COPY.wordPlaceholder}
                    data-testid="survey-word-input"
                    className="w-full resize-none rounded-[14px] border border-[#E9E2D8] bg-white px-3.5 py-2.5 text-[16px] leading-[1.4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                  <button type="submit" disabled={!word.trim()} data-testid="survey-word-send" className="h-11 self-start rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground disabled:opacity-50">
                    {SURVEY_COPY.wordSend}
                  </button>
                </form>
              ) : (
                <div className="mt-auto flex flex-col items-center gap-1 md:mt-0 md:flex-row md:justify-between md:gap-3" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
                  {wordSent ? (
                    <span className="text-[15px] text-[#235741]" data-testid="survey-word-sent">{SURVEY_COPY.wordSent}</span>
                  ) : (
                    <button type="button" onClick={() => setWordOpen(true)} className={`${LINK_CLASS} whitespace-nowrap`} data-testid="survey-word-open">{SURVEY_COPY.word}</button>
                  )}
                  <span className="whitespace-nowrap font-heading text-[18px] italic text-foreground">{SURVEY_COPY.bye}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
