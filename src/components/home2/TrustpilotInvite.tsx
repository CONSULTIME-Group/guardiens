/**
 * Lot TRU3 : la ligne « Votre avis sur Trustpilot » et le message d'Alma qui la
 * met en lumière. Règles et textes : src/lib/trustpilotInvite.ts. Un simple lien,
 * aucun programme de Trustpilot n'est chargé dans la page.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/useAdmin";
import { useMyProfile } from "@/lib/myProfile";
import { useAlmaPanelOpen } from "@/lib/alma/dock-events";
import { useSurveyGate } from "@/lib/surveyGate";
import { surveySettled } from "@/lib/surveyRules";
import { formatFirstName } from "@/lib/formatFirstName";
import { TRUSTPILOT_REVIEW_URL } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";
import { bubblePlacement, spotlightRect } from "@/lib/keysTour";
import { INVITE_OFF, TRUSTPILOT_MESSAGE, TRUSTPILOT_ROW, claimInvite, readInvite, saveInviteAnswer, type Invite } from "@/lib/trustpilotInvite";
import { SOFT } from "./parts";

const DELAY_MS = 2500;
const RETRY_MS = 3000;
const PREVIEW: Invite = { row: true, message: "first", shownAt: null };

function screenBusy(): boolean {
  if (document.visibilityState !== "visible") return true;
  if (document.activeElement?.matches("input, textarea, select, [contenteditable='true']")) return true;
  return !!document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [aria-modal="true"]');
}

export default function TrustpilotInvite({ preview, rowClass, ctaClass }: { preview: boolean; rowClass: string; ctaClass: string }) {
  const { user } = useAuth();
  const userId = user?.id;
  const admin = useAdmin();
  const client = useQueryClient();
  const key = ["trustpilot-invite", userId];
  const { data } = useQuery({
    queryKey: key,
    queryFn: () => readInvite(userId as string),
    enabled: !!userId && !admin.loading && !admin.isAdmin,
    staleTime: Infinity,
    retry: false,
  });
  // L'équipe ne laisse pas d'avis : elle ne voit que l'aperçu, qui n'écrit rien.
  const trial = preview && admin.isAdmin;
  const invite = admin.isAdmin ? (trial ? PREVIEW : null) : data;

  const rowRef = useRef<HTMLLIElement | null>(null);
  const [open, setOpen] = useState(false);
  const tried = useRef(false);
  const [settledBefore] = useState(surveySettled);
  const almaOpen = useAlmaPanelOpen();
  const gate = useSurveyGate();
  const paused = almaOpen || gate.onboarding || gate.active;
  const message = invite?.message ?? null;
  const shownAt = invite?.shownAt ?? null;
  const reminder = message === "reminder";

  useEffect(() => {
    if (!message || !userId || paused || tried.current) return;
    let cancelled = false;
    let timer = 0;
    const attempt = async () => {
      if (cancelled) return;
      if (screenBusy()) { timer = window.setTimeout(attempt, RETRY_MS); return; }
      tried.current = true;
      // L'enquête vient d'être rangée sur cet écran : jamais deux fenêtres de suite, on attend le prochain passage.
      if (surveySettled() && !settledBefore) return;
      if (!trial && !(await claimInvite(userId, shownAt))) return;
      setOpen(true);
      if (!trial) void trackEvent("trustpilot_invite_shown", { metadata: { reminder } });
    };
    timer = window.setTimeout(attempt, DELAY_MS);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [message, userId, paused, trial, shownAt, reminder, settledBefore]);

  const later = useCallback(() => {
    setOpen(false);
    if (trial || !userId) return;
    void saveInviteAnswer(userId, "later", reminder);
    void trackEvent("trustpilot_invite_later", { metadata: { reminder } });
  }, [trial, userId, reminder]);

  const review = (source: "ligne" | "message") => {
    setOpen(false);
    if (trial || !userId) return;
    void saveInviteAnswer(userId, "review", reminder);
    void trackEvent("trustpilot_invite_clicked", { metadata: { source } });
    // Le lien s'ouvre d'abord, la ligne s'en va ensuite.
    window.setTimeout(() => client.setQueryData(key, { ...INVITE_OFF, shownAt: null }), 0);
  };

  if (!invite?.row) return null;
  const link = { href: TRUSTPILOT_REVIEW_URL, target: "_blank", rel: "noopener noreferrer" };
  return (
    <li ref={rowRef}>
      <a {...link} onClick={() => review("ligne")} data-testid="home2-near-trustpilot" className={rowClass}>
        <img src="/cles/cartes/lettre_de_reponse.webp" alt="" loading="lazy" decoding="async" className="h-12 w-12 shrink-0 object-contain" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[17px] font-semibold leading-tight">{TRUSTPILOT_ROW.title}</span>
          <span className={SOFT}>{TRUSTPILOT_ROW.sub}</span>
        </span>
        <span className={ctaClass}>{TRUSTPILOT_ROW.cta}</span>
      </a>
      {open && <Message row={rowRef.current} userId={userId} link={link} onReview={() => review("message")} onLater={later} />}
    </li>
  );
}

/** La page s'assombrit sauf la ligne ; la bulle se pose en bas au téléphone, près de la ligne à l'ordinateur. */
function Message({ row, userId, link, onReview, onLater }: { row: HTMLElement | null; userId?: string; link: { href: string; target: string; rel: string }; onReview: () => void; onLater: () => void }) {
  const { data: profile } = useMyProfile(userId);
  const bubble = useRef<HTMLDivElement | null>(null);
  const cta = useRef<HTMLAnchorElement | null>(null);
  const [box, setBox] = useState<{ r: DOMRect; w: number; h: number; bh: number } | null>(null);

  const measure = useCallback(() => {
    if (row) setBox({ r: row.getBoundingClientRect(), w: window.innerWidth, h: window.innerHeight, bh: bubble.current?.offsetHeight ?? 260 });
  }, [row]);

  useLayoutEffect(() => {
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const bring = (behavior: ScrollBehavior) => {
      if (!row) return;
      const top = row.getBoundingClientRect().top;
      const goal = window.innerWidth < 768 ? 96 : Math.round(window.innerHeight * 0.3);
      if (Math.abs(top - goal) > 24) window.scrollTo({ top: Math.max(0, top + window.scrollY - goal), behavior });
      measure();
    };
    bring(calm ? "auto" : "smooth");
    // La page peut encore se construire : on recadre tant que la ligne est loin.
    const timers = [700, 1400].map((ms) => window.setTimeout(() => bring("auto"), ms));
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => { timers.forEach((t) => window.clearTimeout(t)); window.removeEventListener("scroll", measure); window.removeEventListener("resize", measure); };
  }, [row, measure]);

  useEffect(() => {
    cta.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onLater(); return; }
      if (e.key !== "Tab") return;
      const stops = bubble.current?.querySelectorAll<HTMLElement>("a, button");
      if (!stops?.length) return;
      const list = [...stops];
      const i = list.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onLater]);

  const mobile = !!box && box.w < 768;
  const spot = box ? spotlightRect(box.r, box.w, box.h, box.bh, mobile) : null;
  const width = box ? Math.min(390, box.w - 32) : 390;
  const place = box && spot && !mobile ? bubblePlacement(spot, box.w, box.h, width, box.bh) : null;
  return createPortal(
    <div className="fixed inset-0 z-[80]" data-testid="trustpilot-message">
      <div aria-hidden="true" className="absolute inset-0" style={spot ? undefined : { background: "rgba(29,27,22,0.64)" }} />
      {spot && <div aria-hidden="true" className="pointer-events-none fixed rounded-[18px]" style={{ ...spot, boxShadow: "0 0 0 3000px rgba(29,27,22,0.64)" }} />}
      <div
        ref={bubble}
        role="dialog"
        aria-modal="true"
        aria-labelledby="trustpilot-title"
        aria-describedby="trustpilot-text"
        className={`fixed flex flex-col gap-2.5 bg-[#FBF6EC] px-5 pb-[22px] pt-5 text-foreground ${mobile ? "inset-x-0 bottom-[var(--cookie-banner-h,0px)] rounded-t-[24px] shadow-[0_-8px_28px_rgba(30,25,20,0.28)]" : "rounded-[20px] shadow-[0_12px_30px_rgba(30,25,20,0.3)]"}`}
        style={mobile ? { paddingBottom: "max(22px, env(safe-area-inset-bottom))" } : { width, top: place?.top ?? 24, left: place?.left ?? 24 }}
      >
        <div className="flex items-center gap-3">
          <img src="/alma.png" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full" />
          <span className="text-[16px] text-[#3D3A33]">{TRUSTPILOT_MESSAGE.hello(formatFirstName(profile?.first_name))}</span>
        </div>
        <h2 id="trustpilot-title" className="m-0 font-heading text-[23px] font-semibold leading-tight">{TRUSTPILOT_MESSAGE.title}</h2>
        <p id="trustpilot-text" className="m-0 text-[16px] leading-relaxed text-[#3D3A33]">{TRUSTPILOT_MESSAGE.text}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2.5">
          <button type="button" onClick={onLater} className="inline-flex min-h-11 items-center px-1 text-[16px] text-muted-foreground underline underline-offset-4" data-testid="trustpilot-later">{TRUSTPILOT_MESSAGE.later}</button>
          <a ref={cta} {...link} onClick={onReview} className="inline-flex min-h-[46px] items-center rounded-full bg-primary px-[22px] font-semibold text-primary-foreground no-underline hover:bg-primary/90" data-testid="trustpilot-go">{TRUSTPILOT_MESSAGE.cta}</a>
        </div>
      </div>
    </div>,
    document.body,
  );
}
