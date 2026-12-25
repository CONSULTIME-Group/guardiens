/**
 * Lot ENQ4 (22/12/2026) : formulaire public de l'enquête, à l'adresse /enquete.
 * Sans compte : un jeton rangé dans le navigateur relie les réponses d'un même
 * visiteur, chaque réponse part en base au toucher (public_survey_answer).
 * Un membre connecté est conduit vers son espace, où l'enquête des membres
 * s'ouvre : il répond une seule fois, à son nom.
 * Textes et parcours : src/lib/publicSurvey.ts.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { useCommunityPulse } from "@/hooks/useCommunityPulse";
import { pinceauProps } from "@/lib/lookPreview";
import { Button } from "@/components/ui/button";
import { SurveySocials } from "@/components/survey/SurveySocials";
import {
  OTHER_CHOICE,
  OTHER_LABEL,
  OTHER_MAX,
  SURVEY_COPY,
  SURVEY_ID,
  WORD_MAX,
  firstUnanswered,
  progressLabel,
  surveyIsOpen,
  type SurveyAnswers,
  type SurveyQuestion,
} from "@/lib/memberSurvey";
import {
  HAS_ACCOUNT,
  LOGIN_URL,
  NO_OTHER,
  PUBLIC_COPY,
  PUBLIC_DONE_KEY,
  PUBLIC_TOKEN_KEY,
  SIGNUP_URL,
  publicLead,
  publicQuestions,
  publicSource,
  publicTitle,
} from "@/lib/publicSurvey";

const PHOTO_PORTRAIT = "/enquete/noel-portrait.webp";
const PHOTO_LARGE = "/enquete/noel-large.webp";
const PHOTO_SHARE = "https://guardiens.fr/enquete/noel-partage.jpg";
const PHOTO_ALT = "Un soir de Noël devant une maison en pierre illuminée, des amis autour d'une table, un golden retriever coiffé d'un bonnet de Noël et un chat";
const LETTER = "/saison/vides/hiver-lettre-640.webp";
const SAGE = "/look/pinceau-sauge-hiver.webp";
const NEXT_DELAY_MS = 380;
const LINK_CLASS =
  "inline-flex min-h-11 items-center rounded-full px-1.5 text-[15px] font-medium text-[#453F38] underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

type Step = "welcome" | "compte" | "merci" | number;

/** Espace insécable avant « ? » : le signe ne reste jamais seul sur une ligne. */
const tidy = (text: string): string => text.replace(/ \?/g, "\u00A0?");

function readStore(key: string): string | null {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function writeStore(key: string, value: string): void {
  try { window.localStorage.setItem(key, value); } catch { /* stockage fermé : le parcours continue dans cet onglet */ }
}

export default function PublicSurveyPage() {
  const { user, hasSession } = useAuth();
  const { search } = useLocation();
  const { data: pulse } = useCommunityPulse();
  const [step, setStep] = useState<Step>("welcome");
  const [answers, setAnswers] = useState<SurveyAnswers>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [otherOpen, setOtherOpen] = useState(false);
  const [otherText, setOtherText] = useState("");
  const [word, setWord] = useState("");
  const [wordSent, setWordSent] = useState(false);
  const [done, setDone] = useState(false);
  const tokenRef = useRef<string | null>(null);
  const trapRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    tokenRef.current = readStore(PUBLIC_TOKEN_KEY);
    if (readStore(PUBLIC_DONE_KEY) === "1") { setDone(true); setStep("merci"); }
    void trackEvent("public_survey_shown", { metadata: { source: publicSource(window.location.search) } });
  }, []);

  const questions = useMemo(() => publicQuestions(answers), [answers]);
  // Chaque écran se lit depuis le haut : sans cela, le téléphone garde le défilement de l'écran d'avant.
  useEffect(() => { window.scrollTo({ top: 0 }); }, [step]);
  const open = surveyIsOpen();

  /** Le jeton s'ouvre à la première réponse : une simple visite ne crée aucune ligne. */
  const ensureToken = useCallback(async (): Promise<string | null> => {
    if (tokenRef.current) return tokenRef.current;
    if (trapRef.current?.value) return null;
    const { data, error: startError } = await supabase.rpc("public_survey_start" as never, {
      p_survey: SURVEY_ID, p_source: publicSource(search),
    } as never);
    const token = (data as { token?: string } | null)?.token ?? null;
    if (startError || !token) return null;
    tokenRef.current = token;
    writeStore(PUBLIC_TOKEN_KEY, token);
    return token;
  }, [search]);

  const finish = useCallback(async () => {
    setStep("merci");
    setDone(true);
    writeStore(PUBLIC_DONE_KEY, "1");
    void trackEvent("public_survey_completed", { metadata: { questions: questions.length } });
    if (tokenRef.current) {
      await supabase.rpc("public_survey_complete" as never, { p_token: tokenRef.current, p_word: null } as never).then(() => undefined, () => undefined);
    }
  }, [questions.length]);

  const goTo = useCallback((index: number, list: SurveyQuestion[]) => {
    setOtherOpen(false);
    setOtherText("");
    setError(false);
    if (index >= list.length) { void finish(); return; }
    setStep(index);
  }, [finish]);

  const answer = useCallback(async (question: SurveyQuestion, choice: string, other: string | null) => {
    if (busy) return;
    setBusy(choice);
    setError(false);
    const token = await ensureToken();
    const saved = token
      ? await supabase.rpc("public_survey_answer" as never, { p_token: token, p_question: question.code, p_choice: choice, p_other: other } as never)
      : { error: new Error("no token") };
    if (saved.error) { setBusy(null); setError(true); return; }
    const next = { ...answers, [question.code]: { choice, other } };
    setAnswers(next);
    void trackEvent("public_survey_answered", { metadata: { question: question.code, choice } });
    if (question.code === "rapport" && choice === HAS_ACCOUNT) {
      window.setTimeout(() => { setBusy(null); setStep("compte"); }, NEXT_DELAY_MS);
      return;
    }
    const list = publicQuestions(next);
    const nextIndex = list.findIndex((q) => q.code === question.code) + 1;
    window.setTimeout(() => { setBusy(null); goTo(nextIndex, list); }, NEXT_DELAY_MS);
  }, [answers, busy, ensureToken, goTo]);

  const sendWord = async () => {
    const text = word.trim();
    if (!text || !tokenRef.current) return;
    await supabase.rpc("public_survey_complete" as never, { p_token: tokenRef.current, p_word: text.slice(0, WORD_MAX) } as never).then(() => undefined, () => undefined);
    setWordSent(true);
  };

  // Un membre connecté répond dans son espace : une seule réponse, à son nom.
  if (user && hasSession) return <Navigate to="/dashboard" replace />;

  const question = typeof step === "number" ? questions[step] : null;
  const current = question ? answers[question.code] : undefined;
  const started = Object.keys(answers).length > 0;

  return (
    <main id="main-content" data-testid="public-survey" className="min-h-[100dvh] bg-[#FAF8F5] text-foreground md:flex md:items-center md:justify-center md:p-6">
      <PageMeta title={PUBLIC_COPY.metaTitle} description={PUBLIC_COPY.metaDescription} path="/enquete" image={PHOTO_SHARE} imageAlt={PHOTO_ALT} noindex />
      {/* Champ piège : un envoi automatique le remplit, un visiteur ne le voit pas. */}
      <input ref={trapRef} type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[1040px] flex-col md:min-h-0 md:overflow-hidden md:rounded-[24px] md:border md:border-[#E9E2D8] md:bg-[#FAF8F5] md:shadow-sm">

        {!open && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center" data-testid="public-survey-closed">
            <img src={LETTER} alt="" width={150} height={124} className="h-[124px] w-[150px] object-contain" />
            <h1 className="font-heading text-[27px] font-semibold leading-[1.2]">{PUBLIC_COPY.closedTitle}</h1>
            <p className="max-w-md text-[16px] leading-[1.45] text-[#453F38]">{PUBLIC_COPY.closedBody}</p>
            <Button asChild size="lg"><Link to="/">{PUBLIC_COPY.discover}</Link></Button>
          </div>
        )}

        {open && step === "welcome" && (
          <div className="flex min-h-[100dvh] flex-col md:grid md:min-h-[620px] md:grid-cols-2" data-testid="public-survey-welcome">
            <div className="relative h-[204px] shrink-0 overflow-hidden md:order-2 md:m-5 md:ml-0 md:h-auto md:rounded-[20px]">
              <picture>
                <source media="(min-width: 768px)" srcSet={PHOTO_LARGE} />
                <img src={PHOTO_PORTRAIT} alt={PHOTO_ALT} width={1088} height={640} className="h-full w-full object-cover md:object-[86%_50%]" />
              </picture>
              <div aria-hidden="true" className="absolute inset-0 bg-[rgba(29,27,22,0.16)]" />
              <p className="absolute left-4 top-3.5 rounded-full bg-white/90 px-3.5 py-1.5 text-[14px] font-semibold text-foreground">{PUBLIC_COPY.chip}</p>
            </div>
            <div className="flex flex-1 flex-col gap-3 px-6 pb-4 pt-4 md:order-1 md:justify-center md:gap-4 md:px-12 md:py-10">
              <h1 className="font-heading text-[27px] font-semibold leading-[1.2] md:text-[36px] md:leading-[1.15]" data-testid="public-survey-title">{publicTitle()}</h1>
              <div className="flex flex-col gap-2 text-[16px] leading-[1.45] text-[#453F38] md:text-[17px]">
                <p data-testid="public-survey-lead">{publicLead(pulse?.totalInscrits ?? 0)}</p>
                <p>{PUBLIC_COPY.leadB}</p>
              </div>
              <div className="flex flex-col gap-0.5 rounded-[14px] bg-[#E6EFE9] px-3.5 py-2.5 text-[#235741]">
                <span className="text-[15px] font-semibold">{PUBLIC_COPY.boxTitle}</span>
                <span className="text-[14.5px]">{PUBLIC_COPY.boxLine}</span>
              </div>
              <div className="mt-auto flex flex-col gap-1 md:mt-1 md:gap-3" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-heading text-[19px] italic text-foreground">{SURVEY_COPY.signature}</span>
                  <Link to={LOGIN_URL} className={LINK_CLASS} data-testid="public-survey-login">{PUBLIC_COPY.login}</Link>
                </div>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => { void trackEvent("public_survey_started", { metadata: { resumed: started } }); goTo(firstUnanswered(questions, answers), questions); }}
                  className="w-full md:w-[320px]"
                  data-testid="public-survey-start"
                  {...pinceauProps(started ? PUBLIC_COPY.resume : PUBLIC_COPY.start)}
                >
                  {started ? PUBLIC_COPY.resume : PUBLIC_COPY.start}
                </Button>
              </div>
            </div>
          </div>
        )}

        {open && question && typeof step === "number" && (
          <div className="flex min-h-[100dvh] flex-col gap-3 px-6 pb-3 pt-2.5 md:min-h-[620px] md:gap-5 md:px-12 md:py-8" data-testid="public-survey-question" data-question={question.code}>
            <div className="flex items-center gap-3 pt-2">
              <div role="img" aria-label={`Question ${step + 1} sur ${questions.length}`} className="h-1.5 w-full max-w-[180px] rounded-full bg-[#E9E2D8]">
                <div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.round(((step + 1) * 100) / questions.length)}%` }} />
              </div>
              <span className="font-heading text-[17px] italic text-[#8A5D3B]" data-testid="public-survey-progress">{progressLabel(step, questions.length)}</span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3 md:grid md:grid-cols-2 md:items-center md:gap-14">
              <div className="flex min-w-0 flex-col gap-3 md:gap-4">
                <div className="flex items-center gap-3.5 md:flex-col md:items-start">
                  <img src={question.art} alt="" width={96} height={90} className="h-[90px] w-[96px] shrink-0 object-contain md:h-[200px] md:w-[210px] md:object-left" />
                  <p className="flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#8A5D3B]">
                    <span aria-hidden="true" className="h-px w-5 bg-[#8A5D3B]" />
                    {question.theme}
                  </p>
                </div>
                <h1 className="font-heading text-[23px] font-semibold leading-[1.24] md:text-[34px] md:leading-[1.18]" data-testid="public-survey-question-title">{tidy(question.title)}</h1>
                <p className="font-heading text-[18px] italic leading-snug text-[#8A5D3B] md:text-[21px]">{question.note}</p>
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
                        onClick={() => void answer(question, choice.code, null)}
                        data-testid={`public-survey-choice-${choice.code}`}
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
                  {!NO_OTHER.has(question.code) && (!otherOpen ? (
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => { setOtherOpen(true); setOtherText(current?.choice === OTHER_CHOICE ? current.other ?? "" : ""); }}
                      data-testid="public-survey-other"
                      className="flex min-h-[52px] items-center gap-3 border-t border-[#F0EAE0] bg-[#FBF6EC] px-4 py-2 text-left text-[16px] leading-[1.3] text-[#453F38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary md:min-h-[58px] md:text-[17px]"
                    >
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#8A5D3B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="M4 18l1-4L15.5 3.5a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L8 17l-4 1z" /><path d="M13.5 5.5l3 3" /></svg>
                      <span>{OTHER_LABEL}{current?.choice === OTHER_CHOICE && current.other ? ` : ${current.other}` : ""}</span>
                    </button>
                  ) : (
                    <form
                      className="flex flex-col gap-2 border-t border-[#D5E2DA] bg-[#EFF4F0] px-4 pb-3.5 pt-3"
                      onSubmit={(e) => { e.preventDefault(); const text = otherText.trim(); if (text) void answer(question, OTHER_CHOICE, text.slice(0, OTHER_MAX)); }}
                    >
                      <label htmlFor="public-survey-other-input" className="text-[15px] font-semibold text-[#235741]">{OTHER_LABEL}</label>
                      <div className="flex gap-2">
                        <input
                          id="public-survey-other-input"
                          type="text"
                          size={1}
                          autoFocus
                          maxLength={OTHER_MAX}
                          value={otherText}
                          onChange={(e) => setOtherText(e.target.value)}
                          placeholder={SURVEY_COPY.otherPlaceholder}
                          data-testid="public-survey-other-input"
                          className="h-[46px] min-w-0 flex-1 rounded-[12px] border border-[#B4C4BB] bg-white px-3 text-[16px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        />
                        <button type="submit" disabled={!otherText.trim() || !!busy} className="h-[46px] rounded-full bg-primary px-4 text-[15px] font-semibold text-primary-foreground disabled:opacity-50">
                          {SURVEY_COPY.otherSend}
                        </button>
                      </div>
                    </form>
                  ))}
                </div>
                {error && <p role="alert" className="text-[15px] text-[#8A3B2B]" data-testid="public-survey-error">{SURVEY_COPY.saveError}</p>}
                <div className="mt-auto md:mt-0">
                  {step > 0 && (
                    <button type="button" disabled={!!busy} onClick={() => goTo(step - 1, questions)} className={LINK_CLASS} data-testid="public-survey-previous">
                      {SURVEY_COPY.previous}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {open && step === "compte" && (
          <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 px-6 py-12 text-center md:min-h-[620px]" data-testid="public-survey-account">
            <img src="/saison/hiver-arrivee.webp" alt="" width={210} height={200} className="h-[150px] w-[160px] object-contain" />
            <h1 className="max-w-lg font-heading text-[27px] font-semibold leading-[1.2] md:text-[34px]">{PUBLIC_COPY.accountTitle}</h1>
            <p className="max-w-md text-[16px] leading-[1.45] text-[#453F38] md:text-[17px]">{PUBLIC_COPY.accountBody}</p>
            <Button asChild size="lg" className="w-full max-w-[320px]"><Link to={LOGIN_URL} data-testid="public-survey-account-cta">{PUBLIC_COPY.accountCta}</Link></Button>
            <button type="button" onClick={() => setStep(0)} className={LINK_CLASS}>{SURVEY_COPY.previous}</button>
          </div>
        )}

        {open && step === "merci" && (
          <div className="flex min-h-[100dvh] flex-col gap-3 px-6 pb-4 pt-5 md:grid md:min-h-[620px] md:grid-cols-2 md:items-center md:gap-14 md:px-12 md:py-10" data-testid="public-survey-thanks">
            <div className="flex items-center justify-center">
              <img src={LETTER} alt="" width={150} height={124} className="h-[124px] w-[150px] object-contain md:h-[260px] md:w-[300px]" />
            </div>
            <div className="flex flex-1 flex-col gap-3 md:gap-4">
              <h1 className="text-center font-heading text-[27px] font-semibold leading-[1.2] md:text-left md:text-[38px] md:leading-[1.16]">{PUBLIC_COPY.thanksTitle}</h1>
              <p className="text-center text-[16px] leading-[1.45] text-[#453F38] md:text-left md:text-[18px]">{PUBLIC_COPY.thanksLine}</p>
              <div className="flex flex-col gap-2 rounded-[20px] border border-[#E9E2D8] bg-white px-[18px] pb-4 pt-3.5">
                <p className="font-heading text-[21px] italic leading-tight text-[#8A5D3B] md:text-[24px]">{PUBLIC_COPY.joinTitle}</p>
                <p className="text-[16px] leading-[1.45] text-[#453F38]">{PUBLIC_COPY.joinBody}</p>
                <Button asChild size="lg" className="w-full md:w-[320px]">
                  <Link to={SIGNUP_URL} data-testid="public-survey-signup" onClick={() => void trackEvent("public_survey_signup_clicked", {})} {...pinceauProps(PUBLIC_COPY.joinCta)}>{PUBLIC_COPY.joinCta}</Link>
                </Button>
              </div>
              <Link to="/" className="flex h-12 w-full items-center justify-center rounded-full border-[1.5px] border-primary text-[16px] font-semibold text-[#235741] hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:w-[320px]">
                {PUBLIC_COPY.discover}
              </Link>
              <SurveySocials source="public" />
              {!wordSent && done && tokenRef.current ? (
                <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); void sendWord(); }}>
                  <label htmlFor="public-survey-word" className="text-[15px] font-semibold">{SURVEY_COPY.word}</label>
                  <textarea
                    id="public-survey-word"
                    rows={2}
                    maxLength={WORD_MAX}
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                    placeholder={SURVEY_COPY.wordPlaceholder}
                    className="w-full resize-none rounded-[14px] border border-[#E9E2D8] bg-white px-3.5 py-2.5 text-[16px] leading-[1.4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                  {word.trim() && (
                    <button type="submit" className="h-11 self-start rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground">{SURVEY_COPY.wordSend}</button>
                  )}
                </form>
              ) : wordSent ? (
                <p className="text-[15px] text-[#235741]" role="status">{SURVEY_COPY.wordSent}</p>
              ) : null}
              <p className="mt-auto text-center font-heading text-[17px] italic text-[#8A5D3B] md:text-left">{SURVEY_COPY.bye}</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
