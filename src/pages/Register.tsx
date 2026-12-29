import preparedKeys from "@/assets/aquarelles/histoire-cles-360.webp";
import preparedHelp from "@/assets/aquarelles/univers-entraide-320.webp";
import preparedOuting from "@/assets/missions/spot-jeux-480.webp";
import { readPreparedTarget } from "@/lib/visitorPrep";
import { storedHomeVariant } from "@/lib/homeVariant";
import { useState, useEffect, useMemo, useRef } from "react";
import Head from "@/components/seo/Head";
import { useNavigate, Link, useSearchParams } from "@/lib/router-compat";
import { useTranslation, Trans } from "@/i18n/react";
import i18n from "@/i18n";
import arrivalFr from "@/i18n/locales/fr/arrival.json";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { getSignupRedirectUrl } from "@/lib/authRedirect";
import { resolvePostAuthTarget } from "@/lib/postAuthTarget";
import { rememberSignupRole, withSignupRoleParam } from "@/lib/signupRole";
import { deriveSignupChannel, getSignupSource, withSignupSrcParam } from "@/lib/signupSource";
import { rememberLegalAcceptance } from "@/lib/legalAcceptance";
import { clearReferralCode } from "@/lib/referral";
import { sanitizeRedirect, buildRedirectQuery } from "@/lib/safeRedirect";
import { useToast } from "@/hooks/use-toast";
import { trackEvent, trackEventWithUserId, mapSignupError } from "@/lib/analytics";
import { mapAuthError, isSignupCooldown, REFUSED_PASSWORD_MESSAGE } from "@/lib/authErrorMessages";
import { Eye, EyeOff, MailCheck, ArrowLeft, ArrowUp } from "lucide-react";
import { InAppBrowserBanner } from "@/components/auth/InAppBrowserBanner";
import { AuthIllustrationPanel } from "@/components/auth/AuthIllustrationPanel";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import { PASSWORD_RULE, PASSWORD_RULE_SHORT } from "@/components/auth/breachedPassword";
import "@/components/auth/registration.css";
import { lovable } from "@/integrations/lovable";
import { startOAuthFlow, logOAuthStage, endOAuthFlow } from "@/lib/oauthLogger";
import { arrivalIntentForGuardChoice, detectSignupIntent, guardBoxesFor, resolveGuardChoice, roleForSignupIntent, signupIntentBannerKey, signupIntentMatchesRole, entraideRecapKey, wishesFromRedirect } from "@/lib/signupIntent";
import { serializeWishes, storeWishes } from "@/lib/arrivalDoors";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { ARRIVAL_FLAG, arrivalAppliesToNewSignup } from "@/lib/arrivalFlag";
import { WELCOME_FLAG } from "@/lib/welcomeFlag";
const welcomeTarget = (next: string) => `/bienvenue?next=${encodeURIComponent(next)}`;
import { Suspense } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
// Lot 1 : écrans C1 à C3 chargés seulement drapeau allumé.
const ArrivalC1 = lazy(() => import("@/components/arrival/RegisterArrivalParts").then((m) => ({ default: m.ArrivalC1 })));
const ArrivalC2Header = lazy(() => import("@/components/arrival/RegisterArrivalParts").then((m) => ({ default: m.ArrivalC2Header })));
const ArrivalC3 = lazy(() => import("@/components/arrival/RegisterArrivalParts").then((m) => ({ default: m.ArrivalC3 })));
const welcomeKeys = new URL("../assets/aquarelles/accueil-rencontre-880.webp", import.meta.url).href;
const PREPARED_IMG = { maison: preparedKeys, aide: preparedHelp, sortie: preparedOuting } as const;
const trackArrival = (kind: "viewed" | "completed", step: "C1" | "C2") =>
  void trackEvent(kind === "viewed" ? "arrival_step_viewed" : "arrival_step_completed", { source: "arrival", metadata: { step } });
import {
 Dialog,
 DialogContent,
 DialogHeader,
 DialogTitle,
 DialogDescription,
} from "@/components/ui/dialog";

type Role = "owner" | "sitter" | "both";

// Les textes du formulaire sont prêts avant les blocs chargés à la demande.
i18n.addResourceBundle("fr", "common", { arrival: arrivalFr }, true, true);

const STRENGTH_KEYS = ["", "weak", "medium", "good", "strong"] as const;

/* ── Password strength helper ── */
const getPasswordStrength = (pw: string): { score: 0 | 1 | 2 | 3 | 4; key: typeof STRENGTH_KEYS[number]; color: string } => {
 if (!pw) return { score: 0, key: "", color: "" };
 let score = 0;
 if (pw.length >= 8) score++;
 if (pw.length >= 12) score++;
 if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
 if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;

 const colors: Record<number, string> = {
  0: "",
  1: "bg-strength-weak",
  2: "bg-strength-medium",
  3: "bg-strength-good",
  4: "bg-strength-strong",
 };
 return { score: score as 0 | 1 | 2 | 3 | 4, key: STRENGTH_KEYS[score], color: colors[score] };
};

const COMMON_WEAK_PASSWORDS = new Set([
 "12345678", "123456789", "1234567890", "azertyui", "azerty123",
 "password", "password1", "password123", "motdepasse", "motdepasse1",
 "qwertyui", "qwerty123", "iloveyou", "iloveyou1", "guardiens",
 "guardiens1", "guardiens123", "bonjour1", "bonjour12", "soleil123",
 "abcdefgh", "abc12345", "111111111", "00000000",
]);

const isObviouslyWeak = (pw: string): boolean => {
 const lower = pw.toLowerCase();
 if (COMMON_WEAK_PASSWORDS.has(lower)) return true;
 if (/^(.)\1+$/.test(pw)) return true;
 if (/^(?:0123456789|1234567890|9876543210|0987654321)$/.test(pw)) return true;
 return false;
};

const PW_ADJ = ["Joyeux", "Calme", "Sauvage", "Doux", "Brave", "Curieux", "Vif", "Tendre"];
const PW_NOUN = ["Chat", "Chien", "Lapin", "Renard", "Loup", "Cheval", "Hibou", "Ours"];
const PW_VERB = ["adore", "croque", "grimpe", "danse", "veille", "murmure", "explore"];
const PW_SYM = ["!", "?", "#", "$", "*"];
/**
 * Génère un mot de passe suggéré cryptographiquement sûr, style mémorisable
 * Adjectif+Nom+Symbole+Verbe+4 chiffres. Utilise crypto.getRandomValues pour
 * l'entropie (jamais Math.random). Résultat garanti >= 12 caractères et
 * conçu pour passer le contrôle de force (mix majuscules/minuscules/chiffres/symbole).
 */
const generateSuggestedPassword = (): string => {
  const rand = (max: number): number => {
    // Rejet des valeurs qui biaiseraient le modulo (uniformité stricte).
    const buf = new Uint32Array(1);
    const limit = Math.floor(0xffffffff / max) * max;
    let x = 0;
    do {
      crypto.getRandomValues(buf);
      x = buf[0];
    } while (x >= limit);
    return x % max;
  };
  const pick = <T,>(arr: T[]): T => arr[rand(arr.length)];
  // 4 chiffres [1000, 9999] : ~13 bits d'entropie supplémentaires.
  const num = String(1000 + rand(9000));
  return `${pick(PW_ADJ)}${pick(PW_NOUN)}${pick(PW_SYM)}${pick(PW_VERB)}${num}`;
};

const Register = () => {
 const { t } = useTranslation();
 const [searchParams] = useSearchParams();
 // Les anciens liens ?role=pro et ?as=pro restent valides : ils retombent
 // sur le choix normal entre gardien, propriétaire et polyvalent.
 const rawRole = searchParams.get("role");
 const presetRoleRaw: Role | null =
  rawRole === "owner" || rawRole === "sitter" || rawRole === "both" ? rawRole : null;
 const presetRole: Role | null = presetRoleRaw;
 const presetEmail = (searchParams.get("email") || "").trim().toLowerCase();
 const redirectTarget = sanitizeRedirect(searchParams.get("redirect"));

  // Intention déduite du redirect : /gardiens/… => visiteur = propriétaire,
  // /annonces/… => visiteur = gardien, /projets ou /petites-missions =>
  // entraide (rôle polyvalent). Un ?role= ou ?as=pro explicite gagne
  // toujours. On n'écrase jamais un choix utilisateur.
  const detectedIntent = detectSignupIntent(redirectTarget, presetRoleRaw);
  // Lot ALM11 : ce qu'Alma a préparé avant l'inscription, rappelé à la place du bandeau ordinaire.
  const prepared = readPreparedTarget(redirectTarget);
  const intentBannerKey = prepared ? null : signupIntentBannerKey(detectedIntent, redirectTarget);

  // Rôle initial : preset explicite > intention déduite > null.
  const initialRole: Role | null = presetRole ?? (roleForSignupIntent(detectedIntent) as Role | null);

 const initialStep: 1 | 2 = initialRole ? 2 : 1;

 const [step, setStep] = useState<1 | 2 | "confirmation">(initialStep);
 const [selectedRole, setSelectedRole] = useState<Role | null>(initialRole);
 const [email, setEmail] = useState<string>(() => {
  if (presetEmail) return presetEmail;
  try { return sessionStorage.getItem("guardiens_signup_email") || ""; } catch { return ""; }
 });
 const [password, setPassword] = useState("");
 const submitBusy = useRef(false);
 const [showPassword, setShowPassword] = useState(false);
 const [isLoading, setIsLoading] = useState(false);
 const [isResending, setIsResending] = useState(false);
 const [resendCooldown, setResendCooldown] = useState(0);
 const [resendCount, setResendCount] = useState(0);
 const [formError, setFormError] = useState<string | null>(null);
 // Lot INS-1 (15/11/2026) : mot de passe refusé par le contrôle des fuites,
 // gardé pour proposer un mot de passe sûr tant qu'il reste dans le champ.
 const [refusedPassword, setRefusedPassword] = useState<string | null>(null);
 const [existingAccountOpen, setExistingAccountOpen] = useState(false);
 const [acceptedTerms, setAcceptedTerms] = useState(false);
 const [termsHighlighted, setTermsHighlighted] = useState(false);

 const [totalInscrits, setTotalInscrits] = useState<number | null>(null);
 const [isGoogleLoading, setIsGoogleLoading] = useState(false);

 const { register } = useAuth();
 const navigate = useNavigate();
 const { toast } = useToast();

  // Destination post-inscription centralisée (src/lib/postAuthTarget.ts) :
  // pro vers sa fiche dédiée, propriétaire vers le tunnel de création
  // d'annonce, redirection explicite toujours prioritaire.
  // Lot 1 : drapeau arrival_v2. Éteint, tout reste strictement identique.
  const arrivalFlag = useFeatureFlag(ARRIVAL_FLAG);
  const v2 = arrivalFlag.enabled;
  // Lot ACC1 : nouvel accueil, le compte d'abord. L'écran des choix (C1) passe après, dans le parcours commun.
  const welcomeFlag = useFeatureFlag(WELCOME_FLAG);
  const v3 = v2 && arrivalAppliesToNewSignup(welcomeFlag);
  const flagsLoading = arrivalFlag.loading || welcomeFlag.loading;
  const [entraideIntent, setEntraideIntent] = useState(detectedIntent === "entraide");
  // Lot INS1 étape 1 (12/11/2026) : la garde se coche à l'écran C1. Les cases
  // gardent leur état quand on revient par « Modifier ».
  const [guardBoxes, setGuardBoxes] = useState(() => guardBoxesFor(initialRole, detectedIntent === "entraide"));
  const [guardChosen, setGuardChosen] = useState(false);
  // Lot ARR1 (22/12/2026) : le coup de main et les sorties se cochent aussi.
  const [wishBoxes, setWishBoxes] = useState(() => wishesFromRedirect(redirectTarget));
  const wishes = (["aide", "sortie"] as const).filter((w) => wishBoxes[w]);
  const postAuthTarget = v3
    ? welcomeTarget(redirectTarget ?? "/dashboard")
    : resolvePostAuthTarget(selectedRole, redirectTarget, arrivalAppliesToNewSignup(arrivalFlag));
  useEffect(() => {
    if (!v3 || step !== 1) return;
    // Ouvert aux deux rôles : « Qu'est-ce qui vous tente ? » le précise juste après le compte.
    setSelectedRole((role) => role ?? "both");
    setStep(2);
  }, [v3, step]);

 const pwStrength = useMemo(() => getPasswordStrength(password), [password]);

 const roles = useMemo<{ value: Role; label: string; description: string }[]>(() => [
  { value: "owner", label: t("register_page.roles.owner_label"), description: t("register_page.roles.owner_desc") },
  { value: "sitter", label: t("register_page.roles.sitter_label"), description: t("register_page.roles.sitter_desc") },
  { value: "both", label: t("register_page.roles.both_label"), description: t("register_page.roles.both_desc") },
 ], [t]);

  const emailBlurredRef = useRef(false);
  const passwordBlurredRef = useRef(false);

  useEffect(() => {
  const ref = searchParams.get("ref");
  if (ref) {
  sessionStorage.setItem("guardiens_ref", ref);
  }
  trackEvent("signup_page_loaded", {
  source: "/inscription",
  metadata: { has_ref: !!ref, preset_role: presetRole || null },
  });
  trackEvent("signup_started", {
  source: "/inscription",
  metadata: { has_ref: !!ref, preset_role: presetRole || null },
  });
  if (presetRole) {
  trackEvent("signup_role_selected", {
  source: "/inscription",
  metadata: { role: presetRole, preset: true },
  });
  }
  if (detectedIntent) {
   try {
    trackEvent("signup_intent_detected" as any, {
     source: "/inscription",
     metadata: { intent: detectedIntent, has_redirect: !!redirectTarget, redirect: redirectTarget },
    });
   } catch {}
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

 useEffect(() => {
 if (resendCooldown <= 0) return;
 const tm = setInterval(() => setResendCooldown((s) => Math.max(0, s - 1)), 1000);
 return () => clearInterval(tm);
 }, [resendCooldown]);

 useEffect(() => {
  try {
   if (email) sessionStorage.setItem("guardiens_signup_email", email);
   else sessionStorage.removeItem("guardiens_signup_email");
  } catch {}
 }, [email]);


 useEffect(() => {
 let cancelled = false;
 (async () => {
        const { data: rows } = await supabase.rpc('get_public_stats');
        const data = Array.isArray(rows) ? rows[0] : rows;
        if (!cancelled && data?.total_inscrits && typeof data.total_inscrits === "number") {
          setTotalInscrits(data.total_inscrits);
        }
 })();
 return () => { cancelled = true; };
 }, []);

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (submitBusy.current) return;
  try {
    trackEvent("signup_submit_clicked", {
      source: "/inscription",
      metadata: { role: selectedRole, has_email: !!email, has_password: !!password },
    });
  } catch {}
  if (!selectedRole) return;
  setFormError(null);

 if (password.length < 8) {
 setFormError(t("register_page.error_min_length"));
 try { trackEvent("signup_form_blocked", { source: "/inscription", metadata: { reason: "min_length", role: selectedRole } }); } catch {}
 return;
 }


  // Garde-fou : les liens /inscription?role=... sautent l'étape 1, on doit donc revérifier ici.
  if (!acceptedTerms) {
   // Lot COOK1 : le message s'affiche sous la case, la page y remonte.
   focusTerms();
   try { trackEvent("signup_form_blocked", { source: "/inscription", metadata: { reason: "terms_not_accepted", role: selectedRole } }); } catch {}
   return;
  }

 submitBusy.current = true;
 setIsLoading(true);

 try {
 trackEvent("signup_form_submitted", {
 source: "/inscription",
 metadata: { role: selectedRole },
 });
 } catch {}

 setIsLoading(true);
 const cleanEmail = email.trim().toLowerCase();
 const timeoutPromise = new Promise((_, reject) =>
 setTimeout(() => reject(new Error("timeout")), 15000)
 );

 try {
 const result = await Promise.race([
 // Lot E17 : l'intention d'inscription est écrite sur le compte.
 register(cleanEmail, password, selectedRole, postAuthTarget, arrivalIntentForGuardChoice(entraideIntent, detectedIntent, selectedRole, v2 && guardChosen && guardBoxes.owner && guardBoxes.sitter), v2 ? serializeWishes(wishes) : ""),
 timeoutPromise,
 ]) as any;

 const newUserId = result?.user?.id ?? null;

  try {
  if (typeof window !== "undefined") {
  localStorage.setItem("first_dashboard_seen", "pending");
  if (newUserId) localStorage.setItem("first_dashboard_role", selectedRole);
  }
  } catch {}


 // Lot PAR1 : le code d'invitation est parti avec l'inscription, la base a rattaché le filleul.
 clearReferralCode();

 if (result?.session) {
 try {
 trackEventWithUserId(newUserId, "signup_completed", {
 source: "/inscription",
 metadata: { role: selectedRole, user_id: newUserId, auto_confirmed: true, home_variant: storedHomeVariant(), prepared: prepared?.kind ?? null, channel: deriveSignupChannel(getSignupSource()) },
 });
 } catch {}
 navigate(postAuthTarget);
 return;
 }

 // Lot 1 : signup_completed part au succès de signUp, même sans session
 // (confirmation email attendue). La clé locale évite un second envoi par
 // /auth/confirm sur le même appareil.
 try {
  if (newUserId) {
   localStorage.setItem(`signup_completed_tracked_${newUserId}`, "1");
   trackEventWithUserId(newUserId, "signup_completed", {
    source: "/inscription",
    metadata: { role: selectedRole, user_id: newUserId, auto_confirmed: false, via: "signup", home_variant: storedHomeVariant(), prepared: prepared?.kind ?? null, channel: deriveSignupChannel(getSignupSource()) },
   });
  }
 } catch {}
 if (v2) trackArrival("completed", "C2");
 setStep("confirmation");
 } catch (error: any) {
 const rawMessage = error?.message || "unknown";
 // Lot INS-1 : second envoi dans la minute. Le compte est créé et l'email de
 // confirmation est parti au premier envoi : l'écran de confirmation s'ouvre.
 if (isSignupCooldown(rawMessage)) {
  try { trackEvent("signup_resubmitted_in_cooldown" as any, { source: "/inscription", metadata: { role: selectedRole } }); } catch {}
  setFormError(null);
  setStep("confirmation");
  return;
 }
 // Toujours logger le brut pour diagnostiquer les catch-all silencieux
 // eslint-disable-next-line no-console
 console.error("signup_failed_raw", { message: rawMessage, code: error?.code, status: error?.status, name: error?.name });
 try { logger.error("signup_failed_raw", { message: rawMessage, code: error?.code, status: error?.status }); } catch {}
 try {
 trackEvent("signup_failed", {
 source: "/inscription",
 metadata: {
 stage: "auth",
 error_code: mapSignupError(rawMessage),
 error_message: rawMessage.slice(0, 200),
 role: selectedRole,
 },
 });
 } catch {}
 if (error.message === "timeout") {
 setFormError(t("register_page.error_timeout"));
 } else {
 const info = mapAuthError(error);
 if (info.code === "user_already_exists") {
 setExistingAccountOpen(true);
 } else {
 // Toujours persistant, jamais toast éphémère : l'utilisateur doit pouvoir relire.
 if (info.code === "weak_password") {
  // Lot INS-1 : le message dit quoi faire et propose un mot de passe sûr.
  setRefusedPassword(password);
  setShowPassword(true);
  setFormError(REFUSED_PASSWORD_MESSAGE);
  setTimeout(() => document.getElementById("password")?.focus(), 50);
 } else {
  setFormError(`${info.title}. ${info.description ?? ""}`.trim());
 }
 }
 }
 } finally {
 submitBusy.current = false;
 setIsLoading(false);
 }
 };

 const handleResendEmail = async () => {
 if (resendCooldown > 0 || isResending) return;
 setIsResending(true);
 const { error } = await supabase.auth.resend({
 type: "signup",
 email,
 options: {
 emailRedirectTo: getSignupRedirectUrl(postAuthTarget),
 },
 });
 if (error) {
 const info = mapAuthError(error);
 toast({
 variant: "destructive",
 title: info.title,
 description: info.description,
 });
 } else {
 setResendCount((n) => n + 1);
 setResendCooldown(45);
 toast({
 title: t("register_page.confirmation.resend_toast_title"),
 description: t("register_page.confirmation.resend_toast_body", { email }),
 });
 }
 setIsResending(false);
 };

 const goToLoginWithEmail = () => {
  const params = new URLSearchParams();
  if (email) params.set("email", email);
  if (redirectTarget) params.set("redirect", redirectTarget);
  const qs = params.toString();
  navigate(`/login${qs ? `?${qs}` : ""}`);
 };

  // Lot COOK1 (12/11/2026) : case oubliée, par email comme par Google. Le bloc
  // passe en rouge, le message s'affiche sous la case, la page y remonte et
  // la case prend le focus.
  const focusTerms = () => {
    setFormError(null);
    setTermsHighlighted(true);
    setTimeout(() => {
      const box = document.getElementById("accept-terms");
      box?.scrollIntoView({ behavior: "smooth", block: "center" });
      box?.focus({ preventScroll: true });
    }, 50);
  };

  const handleGoogleSignUp = async () => {
    if (!acceptedTerms) {
      logOAuthStage("blocked_terms", "/inscription");
      // Lot COOK1 : même rappel que par email, sous la case.
      focusTerms();
      return;
    }
 setIsGoogleLoading(true);
 startOAuthFlow("/inscription");
 try {
 trackEvent("signup_form_submitted", {
 source: "/inscription",
 metadata: { role: selectedRole, method: "google" },
 });
 } catch {}
  // Lot 0 : Google ne transmet pas le rôle, il est gardé localement et dans l'URL de retour.
  if (selectedRole) rememberSignupRole(selectedRole);
  // Lot J1 : la case cochée vaut acceptation, transmise au retour de Google.
  rememberLegalAcceptance("signup_google");
  // Lot SRC1 : la source d'arrivée voyage dans l'URL de retour, comme le rôle.
  const googleRedirectUrl = `${window.location.origin}${withSignupSrcParam(selectedRole ? withSignupRoleParam(postAuthTarget, selectedRole) : postAuthTarget)}`;

  logOAuthStage("sdk_called", "/inscription", {
 role: selectedRole,
 redirect_uri: googleRedirectUrl,
 });
 const result = await lovable.auth.signInWithOAuth("google", {
 redirect_uri: googleRedirectUrl,
 extraParams: {
 prompt: "select_account",
 ...(email.trim() ? { login_hint: email.trim().toLowerCase() } : {}),
 },
 });
 if (result.error) {
 const info = mapAuthError(result.error as any);
 logOAuthStage("error", "/inscription", { code: info.code, title: info.title });
 endOAuthFlow("error");
 toast({ variant: "destructive", title: info.title, description: info.description });
 setIsGoogleLoading(false);
 return;
 }
 if (result.redirected) {
 logOAuthStage("redirecting", "/inscription");
 return;
 }
  logOAuthStage("tokens_received", "/inscription");
  navigate(postAuthTarget, { replace: true });
 };

 return (
 <div data-registration className={cn("min-h-screen flex bg-background", v2 && "arrival-root")}>
 <Head><meta name="robots" content="noindex, follow" /></Head>

 {v3 ? (
  <div className="hidden bg-background lg:flex lg:w-[42%] lg:items-center lg:justify-end lg:p-10" aria-hidden="true">
   <img src={welcomeKeys} alt="" width={880} height={1167} className="h-auto max-h-[76vh] w-full object-contain" />
  </div>
 ) : <AuthIllustrationPanel
 title={t("register_page.panel_title")}
 description={t("register_page.panel_desc")}
 footerSlot={
 totalInscrits !== null && totalInscrits > 0 ? (
 <div className="mt-8 inline-flex items-center gap-3 rounded-full bg-card/85 backdrop-blur-md pl-3 pr-5 py-2 border border-border/60 shadow-sm">
 <span className="inline-flex items-center justify-center min-w-[2.5rem] h-9 px-2 rounded-full bg-primary/10 text-primary font-heading text-lg font-bold tabular-nums">
 {totalInscrits}
 </span>
 <span className="text-sm text-foreground/80">{t("register_page.members_badge_suffix")}</span>
 </div>
 ) : null
 }
 />}

 <Link
 to="/"
 className="absolute top-4 left-4 lg:top-6 lg:left-6 z-20 inline-flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2.5 min-h-[44px] text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors shadow-md"
 >
 <ArrowLeft className="h-4 w-4" aria-hidden="true" />
 {t("register_page.retour_site")}
 </Link>


 <div data-registration-content className="min-w-0 flex-1 flex items-center justify-center px-6 pt-16 pb-24 md:pt-12 md:pb-12">
 <div className={cn("w-full max-w-md", (flagsLoading || (v3 && step === 1)) && "invisible")} aria-busy={flagsLoading}>
 <div className="text-center mb-2 md:mb-4 lg:mb-8">
 <Link to="/" className="inline-block">
 <h1 className="font-heading text-2xl lg:text-4xl font-bold mb-1 lg:mb-3 hover:opacity-80 transition-opacity">
 <span className="text-primary">g</span>uardiens
 </h1>
 </Link>
 {step !== "confirmation" && !v2 && (
 <>
 <div className="mt-2 lg:mt-3 mb-1 lg:mb-2 flex flex-col items-center gap-1 lg:gap-1.5" aria-label={t("register_page.step_aria", { step })}>
 <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold px-2.5 py-0.5 lg:py-1">
 <span className="tabular-nums">{t("register_page.step_label", { step })}</span>
 </span>
 <div className="w-32 h-1 rounded-full bg-muted overflow-hidden" role="progressbar" aria-valuenow={step === 1 ? 50 : 100} aria-valuemin={0} aria-valuemax={100}>
 <div
 className="h-full bg-primary transition-all duration-500 ease-out"
 style={{ width: step === 1 ? "50%" : "100%" }}
 />
 </div>
 </div>
 <p className="font-heading text-foreground text-xl lg:text-2xl mt-2 lg:mt-3">
 {step === 1 ? t("register_page.welcome") : t("register_page.almost_done")}
 </p>
 <p className="text-xs lg:text-sm text-muted-foreground mt-0.5 lg:mt-1">
 {step === 1 ? t("register_page.step_1_sub") : t("register_page.step_2_sub")}
 </p>
 </>
 )}
 </div>

 {/* Lot INS2 (24/11/2026) : au téléphone, le compteur de membres passe sous
     « Créer mon compte » (membersCountLine, plus bas) ; il reste ici entre 768 et 1 023 px. */}
 {step === 2 && totalInscrits !== null && totalInscrits > 0 && (
 <div className="hidden md:flex lg:hidden items-center justify-center gap-2 mb-6 text-sm text-muted-foreground">
 <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold">
 {totalInscrits}
 </span>
 <span>{t("register_page.members_count")}</span>
 </div>
 )}

 <InAppBrowserBanner className="mb-4 lg:mb-6" />

 {step === "confirmation" && v2 && (
  <Suspense fallback={null}><ArrivalC3
   email={email}
   onResend={handleResendEmail}
   resendDisabled={isResending || resendCooldown > 0}
   cooldown={resendCooldown}
   onFixEmail={() => { setStep(2); setResendCount(0); setResendCooldown(0); }}
  /></Suspense>
 )}

 {step === "confirmation" && !v2 && (
 <div className="flex flex-col items-center text-center space-y-5 py-4 animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
 <div className="rounded-full bg-primary/10 p-4">
 <MailCheck className="h-10 w-10 text-primary" />
 </div>
 <div className="space-y-2">
 <h2 className="font-heading text-xl font-semibold text-foreground">
 {t("register_page.confirmation.title")}
 </h2>
 <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
 <Trans
   i18nKey="register_page.confirmation.body"
   values={{ email }}
   components={{
     1: <span className="font-medium text-foreground break-all" />,
     2: <strong className="text-foreground" />,
     3: <strong className="text-foreground" />,
   }}
 />
 </p>
 </div>

 <div className="w-full max-w-sm rounded-lg bg-warning-soft border border-warning-border px-4 py-3 text-left space-y-2">
 <p className="text-sm font-semibold text-warning-foreground">
 {t("register_page.confirmation.spam_title")}
 </p>
 <ul className="text-xs text-warning-foreground/85 leading-relaxed space-y-1 list-disc pl-4">
  <li>
   <Trans i18nKey="register_page.confirmation.spam_check" components={{ 1: <strong />, 2: <strong /> }} />
  </li>
  <li>
   <Trans i18nKey="register_page.confirmation.spam_hotmail" components={{ 1: <strong /> }} />
  </li>
  <li>
   <Trans i18nKey="register_page.confirmation.spam_sender" components={{ 1: <span className="font-mono text-[11px]" /> }} />
  </li>
  <li>{t("register_page.confirmation.spam_delay")}</li>
 </ul>
 </div>

 <Button
 type="button"
 variant="outline"
 size="lg"
 onClick={handleResendEmail}
 disabled={isResending || resendCooldown > 0}
 className="w-full max-w-sm"
 >
 {isResending
 ? t("register_page.confirmation.resend_sending")
 : resendCooldown > 0
 ? t("register_page.confirmation.resend_cooldown", { s: resendCooldown })
 : resendCount > 0
 ? t("register_page.confirmation.resend_again")
 : t("register_page.confirmation.resend_first")}
 </Button>

 <p className="text-xs text-muted-foreground/80 leading-relaxed max-w-sm">
 <Trans i18nKey="register_page.confirmation.mobile_tip" components={{ 1: <strong /> }} />
 </p>

 <div className="flex flex-col items-center gap-2 pt-2">
 <button
 type="button"
 onClick={() => { setStep(presetRole ? 2 : 1); setResendCount(0); setResendCooldown(0); }}
 className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
 >
 {t("register_page.confirmation.wrong_email")}
 </button>
 <button
 type="button"
 onClick={goToLoginWithEmail}
 className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
 >
 <ArrowLeft className="h-4 w-4" aria-hidden="true" />
 {t("register_page.confirmation.back_login")}
 </button>
 <Link
 to="/contact"
 className="text-xs text-muted-foreground/70 hover:text-foreground mt-2"
 >
 {t("register_page.confirmation.contact")}
 </Link>
 </div>
 </div>
 )}

  {step === 1 && v2 && (
   <Suspense fallback={<div className="min-h-[620px]" aria-hidden="true" />}><ArrivalC1
    checked={{ ...guardBoxes, ...wishBoxes }}
    loginHref={`/login${buildRedirectQuery(redirectTarget)}`}
    onToggle={(r) => {
     if (r === "aide" || r === "sortie") setWishBoxes((prev) => ({ ...prev, [r]: !prev[r] }));
     else setGuardBoxes((prev) => ({ ...prev, [r]: !prev[r] }));
     setFormError(null);
    }}
    onContinue={() => {
     // Lot INS1 étape 1 : une case, les deux, ou aucune. Sans case cochée,
     // la personne arrive par l'entraide et les sorties (rôle polyvalent).
     const outcome = resolveGuardChoice(guardBoxes.owner, guardBoxes.sitter);
     setSelectedRole(outcome.role as Role);
     setEntraideIntent(outcome.entraide);
     setGuardChosen(true);
     try {
      if (outcome.entraide) localStorage.setItem("guardiens_signup_intent", "entraide");
      else localStorage.removeItem("guardiens_signup_intent");
     } catch {}
     storeWishes(wishes);
     trackEvent("signup_role_selected", {
      source: "/inscription",
      metadata: { role: outcome.role, choice: outcome.choice, ...(outcome.entraide ? { intent: "entraide" } : {}), ...(wishes.length ? { wishes } : {}) },
     });
     trackArrival("completed", "C1");
     setStep(2);
    }}
   /></Suspense>
  )}

  {step === 1 && !v2 && (
  <>
  <div className="space-y-3 animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
  {roles.map((role) => (
  <button
  key={role.value}
  type="button"
  onClick={() => {
  setSelectedRole(role.value);
  setFormError(null);
  trackEvent("signup_role_selected", {
  source: "/inscription",
  metadata: { role: role.value },
  });
  }}
  className={cn(
  "group relative w-full text-left p-3.5 lg:p-4 rounded-lg border-2 transition-all duration-200",
  "hover:border-primary hover:bg-primary/5",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
  selectedRole === role.value ? "border-primary bg-primary/5" : "border-border"
  )}
  >
  <div className="font-semibold text-sm lg:text-base mb-0.5">{role.label}</div>
  <div className="text-xs lg:text-sm text-muted-foreground leading-snug">{role.description}</div>
  </button>
   ))}
  </div>

  <Button
    type="button"
    size="lg"
    className="w-full mt-4"
    disabled={!selectedRole}
    onClick={() => {
      if (!selectedRole) return;
      setStep(2);
    }}
  >
    {t("register_page.continue")}
  </Button>


   <p className="mt-4 text-center text-[11px] lg:text-xs text-muted-foreground/80">
     {t("register_page.role_change_hint")}
   </p>
  </>
  )}

  {step === 2 && (
  <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5 animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
  {v3 && (
   <div className="space-y-2 text-center lg:text-left" data-testid="accueil-compte">
    <h2 className="font-heading text-[28px] font-semibold leading-tight lg:text-[40px]">Bienvenue sur Guardiens</h2>
    <p className="text-base leading-snug text-muted-foreground lg:text-lg">On garde les maisons et les animaux des uns et des autres, on se rend service, on sort ensemble. Guardiens est gratuit.</p>
   </div>
  )}
  {v2 && !v3 && (
   <Suspense fallback={<div className="min-h-[148px]" aria-hidden="true" />}><ArrivalC2Header
    recap={entraideIntent ? entraideRecapKey(wishBoxes) : selectedRole === "owner" ? "arrival.c1.owner_title" : selectedRole === "sitter" ? "arrival.c1.sitter_title" : selectedRole === "both" ? "arrival.c2.both_recap" : (roles.find((r) => r.value === selectedRole)?.label ?? "")}
    onModify={() => setStep(1)}
   /></Suspense>
  )}
  {prepared && (
   <div data-testid="signup-prepared" className="flex items-center gap-3 border-y border-border py-3">
    <img src={PREPARED_IMG[prepared.kind]} alt="" width={72} height={64} className="h-16 w-[72px] shrink-0 object-contain" />
    <div className="min-w-0">
     <p className="break-words text-[17px] font-semibold leading-snug text-foreground">{prepared.title}</p>
     <p className="mt-0.5 text-[15px] text-muted-foreground">Vous la retrouvez juste après, prête à relire.</p>
    </div>
   </div>
  )}
  {intentBannerKey && signupIntentMatchesRole(detectedIntent, selectedRole, entraideIntent) && (
   <div className="rounded-lg border border-terra-border/60 bg-terra-soft/60 px-4 py-3 text-sm text-foreground">
    {t(`register_page.intent_banner.${intentBannerKey}`)}
   </div>
  )}
  <div className={cn("text-center mb-4", v2 && "hidden")}>
  <span className="inline-block px-4 py-1.5 rounded-pill bg-primary/10 text-primary text-sm font-medium">
  {roles.find((r) => r.value === selectedRole)?.label}
  </span>
  <button type="button" onClick={() => setStep(1)} className="block mx-auto mt-2 text-xs text-muted-foreground hover:text-foreground">
  {t("register_page.change_role")}
  </button>
  </div>

  <div className="space-y-2">
  {/* Lot COOK1 (12/11/2026) : toute la ligne est la cible (56 px), case de
      24 px, liens sur une ligne à part pour que le texte se touche sans
      ouvrir un lien. Mesure du 12/11 : case de 16 px, 22 blocages en 7 jours. */}
  <div
    data-testid="terms-block"
    className={cn(
      "overflow-hidden rounded-2xl transition-colors",
      termsHighlighted && !acceptedTerms
        ? "border-2 border-destructive bg-destructive/5"
        : "border border-field bg-card"
    )}
  >
    <label htmlFor="accept-terms" className="flex min-h-[56px] cursor-pointer items-center gap-3 px-3.5 text-[15px] font-medium leading-5 text-foreground">
      <Checkbox
        id="accept-terms"
        aria-label="J'accepte les conditions générales d'utilisation, les conditions générales de service et la politique de confidentialité"
        aria-describedby={termsHighlighted && !acceptedTerms ? "terms-error" : undefined}
        aria-invalid={termsHighlighted && !acceptedTerms ? true : undefined}
        checked={acceptedTerms}
        onCheckedChange={(v) => {
          const checked = v === true;
          setAcceptedTerms(checked);
          if (checked) {
            setTermsHighlighted(false);
            setFormError(null);
            try { trackEvent("signup_terms_checked", { source: "/inscription", metadata: { step: 2 } }); } catch {}
          }
        }}
        className="m-2.5 h-6 w-6 rounded-md [&_svg]:h-5 [&_svg]:w-5"
      />
      <span>{t("register_page.accept_short")}</span>
    </label>
    <p className="pb-2.5 pl-[70px] pr-3.5 text-[13px] leading-[18px] text-muted-foreground">
      <Trans
        i18nKey="register_page.accept_read"
        components={{
          1: <Link to="/cgu" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2" />,
          2: <Link to="/cgs" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2" />,
          3: <Link to="/confidentialite" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2" />,
        }}
      />
    </p>
  </div>
  {termsHighlighted && !acceptedTerms && (
    <p id="terms-error" role="alert" className="text-sm font-medium leading-5 text-destructive">
      {t("register_page.terms_required_hint")}
    </p>
  )}
  </div>

  <Button

  type="button"
  variant="outline"
  size="lg"
  className="w-full"
  onClick={handleGoogleSignUp}
  disabled={isGoogleLoading || isLoading}
  >
  <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
  {isGoogleLoading ? t("register_page.google_loading") : t("register_page.google_cta")}
  </Button>

  <div className="relative" role="separator">
  <div className="absolute inset-0 flex items-center">
  <span className="w-full border-t border-border" />
  </div>
  <div className="relative flex justify-center text-xs uppercase">
  <span className="bg-background px-2 text-muted-foreground">{t("register_page.or_email")}</span>
  </div>
  </div>

  <div className="space-y-2">
   <Label htmlFor="email">{t("register_page.email_label")}</Label>
   <Input
    id="email"
    type="email"
    placeholder={t("register_page.email_placeholder")}
    value={email}
    onChange={(e) => { setEmail(e.target.value); setFormError(null); }}
     onFocus={() => { try { trackEvent("signup_form_field_focused" as any, { source: "/inscription", metadata: { field: "email" } }); } catch {} }}
     onBlur={(e) => {
       if (emailBlurredRef.current) return;
       if (!e.target.value.trim()) return;
       emailBlurredRef.current = true;
       try { trackEvent("signup_email_entered", { source: "/inscription" }); } catch {}
     }}
    required
    autoComplete="email"
    className="rounded-lg h-12"
   />
  </div>
  <div className="space-y-2">
   <div className="flex items-center justify-between">
    <Label htmlFor="password">{t("register_page.password_label")}</Label>
    <button
     type="button"
     onClick={() => {
       const pw = generateSuggestedPassword();
       setPassword(pw);
       setShowPassword(true);
       setFormError(null);
       try {
         trackEvent("signup_password_generated" as any, { source: "/inscription" });
         trackEvent("signup_password_generated_used" as any, { source: "/inscription" });
       } catch {}
     }}
     className="text-xs text-primary hover:underline"
    >
     {t("register_page.suggest_password")}
    </button>
   </div>
   <div className="relative">
    <Input
     id="password"
     type={showPassword ? "text" : "password"}
     placeholder={t("register_page.password_placeholder")}
     value={password}
     onChange={(e) => { setPassword(e.target.value); setFormError(null); }}
      onFocus={() => { try { trackEvent("signup_form_field_focused" as any, { source: "/inscription", metadata: { field: "password" } }); } catch {} }}
      onBlur={(e) => {
        if (passwordBlurredRef.current) return;
        if (!e.target.value) return;
        passwordBlurredRef.current = true;
        try { trackEvent("signup_password_entered", { source: "/inscription" }); } catch {}
      }}
     required
     minLength={8}
     autoComplete="new-password"
     aria-describedby="password-rule"
     className="rounded-lg h-12 pr-12"
    />
    <button
     type="button"
     onClick={() => setShowPassword(!showPassword)}
     aria-label={showPassword ? t("register_page.hide_password") : t("register_page.show_password")}
     aria-pressed={showPassword}
     className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
    >
     {showPassword ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
    </button>
   </div>

   <p id="password-rule" className="text-xs leading-relaxed text-muted-foreground" data-testid="password-hint"><span className="md:hidden" data-testid="password-hint-short">{PASSWORD_RULE_SHORT}</span><span className="hidden md:inline">{PASSWORD_RULE}</span></p>
   <div className={password ? "min-h-[54px]" : "min-h-0 md:min-h-[54px]"} data-testid="password-meter-slot"><PasswordStrengthMeter password={password} isCommon={isObviouslyWeak(password)} /></div>

   {formError && (
     <div role="alert" aria-live="polite" data-testid="signup-form-error" className="text-sm text-destructive bg-destructive/5 border border-destructive/30 rounded-md px-3 py-2 space-y-2">
       <p>{formError}</p>
       {refusedPassword !== null && refusedPassword === password && (
         <Button
           type="button"
           variant="outline"
           data-testid="signup-suggest-after-refusal"
           className="min-h-11 w-full sm:w-auto"
           onClick={() => {
             setPassword(generateSuggestedPassword());
             setShowPassword(true);
             setRefusedPassword(null);
             setFormError(null);
             try { trackEvent("signup_password_generated_used" as any, { source: "/inscription", metadata: { after: "weak_password" } }); } catch {}
           }}
         >
           Utiliser un mot de passe proposé
         </Button>
       )}
     </div>
   )}
  </div>

           <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
             {isLoading ? t("register_page.submitting") : t("register_page.submit")}
           </Button>
           {/* Lot COOK1 : tant que la case reste vide après un essai, un rappel touchable reste sous le bouton. */}
           {termsHighlighted && !acceptedTerms && (
             <button
               type="button"
               data-testid="terms-reminder"
               onClick={() => {
                 try { trackEvent("signup_terms_reminder_clicked", { source: "/inscription" }); } catch {}
                 focusTerms();
               }}
               className="mx-auto flex min-h-[44px] w-full items-center justify-center gap-2 text-sm font-medium text-destructive underline underline-offset-2"
             >
               <ArrowUp className="h-4 w-4" aria-hidden="true" />
               {t("register_page.terms_reminder")}
             </button>
           )}
           <div className="min-h-6 md:hidden">
           {step === 2 && totalInscrits !== null && totalInscrits > 0 && (
             <div data-testid="members-count-under-submit" className="md:hidden flex items-center justify-center gap-2 text-sm text-muted-foreground">
               <span className="inline-flex items-center justify-center min-w-6 h-6 px-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tabular-nums">
                 {totalInscrits}
               </span>
               <span>{t("register_page.members_count")}</span>
             </div>
           )}
           </div>
  </form>
  )}

   {step !== "confirmation" && !(v2 && step === 1) && (
   <div className="mt-6 text-center text-sm text-muted-foreground">
    <p>
    {t("register_page.have_account")}{" "}
    <Link to={`/login${buildRedirectQuery(redirectTarget)}`} className="text-primary font-medium hover:underline">{t("register_page.sign_in")}</Link>
    </p>
    <Link
     to="/"
     className="mt-4 inline-flex items-center gap-1.5 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
    >
     <ArrowLeft className="h-4 w-4" aria-hidden="true" />
     {t("auth_common.back_to_home")}
    </Link>
   </div>
   )}

 </div>
 </div>

 <Dialog open={existingAccountOpen} onOpenChange={setExistingAccountOpen}>
 <DialogContent className="sm:max-w-md">
 <DialogHeader>
 <DialogTitle>{t("register_page.existing.title")}</DialogTitle>
 <DialogDescription>
 {t("register_page.existing.body")}
 </DialogDescription>
 </DialogHeader>
 <div className="flex flex-col gap-3 pt-2">
 <Button onClick={() => { setExistingAccountOpen(false); goToLoginWithEmail(); }}>
 {t("register_page.existing.sign_in")}
 </Button>
 <Button variant="ghost" onClick={() => { setExistingAccountOpen(false); navigate("/forgot-password"); }}>
 {t("register_page.existing.forgot")}
 </Button>
 </div>
 </DialogContent>
 </Dialog>
 </div>
 );
};

export default Register;
