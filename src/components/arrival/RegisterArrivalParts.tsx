/**
 * Lot 1, parcours d'arrivée v2 : étapes C1 (choix) et C3 (email envoyé)
 * de l'inscription, affichées seulement drapeau arrival_v2 allumé.
 */
import { Link } from "@/lib/router-compat";
import { Trans } from "@/i18n/react";
import { mailboxFor } from "@/lib/arrival";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Eyebrow, Gouache, useArrivalT, useArrivalViewed } from "./ArrivalUI";
const gouacheAnnonce = new URL("../../assets/aquarelles/univers-gardes-320.webp", import.meta.url).href;
const gouacheGarde = new URL("../../assets/aquarelles/final-arrivee-240.webp", import.meta.url).href;
// Lot INS1 étape 1 : illustration déjà présente dans le dépôt (gouache « jeux » de l'entraide).
const gouacheJeux = new URL("../../assets/missions/spot-jeux-160.webp", import.meta.url).href;
const gouacheAide = new URL("../../assets/aquarelles/univers-entraide-320.webp", import.meta.url).href;
const mailbox = new URL("../../assets/aquarelles/arrivee-email-360.webp", import.meta.url).href;

export type C1Box = "owner" | "aide" | "sitter" | "sortie";

/** Lot ARR1 (22/12/2026) : quatre cases à égalité, la garde en tête (avant : l'entraide « incluse, rien à cocher »). */
export function ArrivalC1({ checked, onToggle, onContinue, loginHref }: {
  checked: Record<C1Box, boolean>; onToggle: (b: C1Box) => void; onContinue: () => void; loginHref: string;
}) {
  const t = useArrivalT();
  useArrivalViewed("C1");
  const cards: { box: C1Box; img: string }[] = [
    { box: "owner", img: gouacheAnnonce },
    { box: "aide", img: gouacheAide },
    { box: "sitter", img: gouacheGarde },
    { box: "sortie", img: gouacheJeux },
  ];
  return (
    <div className="space-y-3 md:space-y-4" data-testid="arrival-c1">
      <p className="text-center text-sm text-muted-foreground">{t("arrival.c1.header")}</p>
      <div className="space-y-1">
        <h2 id="arrival-c1-title" className="text-[26px] font-semibold leading-tight md:text-[28px]">{t("arrival.c1.title")}</h2>
        <p id="arrival-c1-hint" className="text-base leading-snug text-foreground/80">{t("arrival.c1.hint")}</p>
      </div>
      <div role="group" aria-labelledby="arrival-c1-title" aria-describedby="arrival-c1-hint" className="space-y-2 md:space-y-2.5">
        {cards.map((c) => (
          <label key={c.box} htmlFor={`arrival-c1-${c.box}`} data-checked={checked[c.box] ? "true" : "false"}
            className="arrival-card arrival-check-card flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left">
            <input
              id={`arrival-c1-${c.box}`}
              type="checkbox"
              checked={checked[c.box]}
              onChange={() => onToggle(c.box)}
              aria-labelledby={`arrival-c1-${c.box}-title`}
              aria-describedby={`arrival-c1-${c.box}-text`}
              className="arrival-checkbox mx-1 h-6 w-6 shrink-0"
            />
            <span className="min-w-0 flex-1">
              <span id={`arrival-c1-${c.box}-title`} className="block text-[17px] font-semibold leading-tight">{t(`arrival.c1.${c.box}_title`)}</span>
              <span id={`arrival-c1-${c.box}-text`} className="mt-0.5 block text-sm leading-snug text-muted-foreground">{t(`arrival.c1.${c.box}_text`)}</span>
            </span>
            <img src={c.img} alt="" aria-hidden="true" width={56} height={56} className="illustration-blend h-14 w-14 shrink-0 object-contain" />
          </label>
        ))}
      </div>
      <Button type="button" size="xl" className="w-full" onClick={onContinue}>
        {t("arrival.continue")}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {t("arrival.c1.have_account")} <Link to={loginHref} className="arrival-link">{t("arrival.c1.sign_in")}</Link>
      </p>
    </div>
  );
}

/**
 * `recap` : une clé arrival.* (traduite ici, une fois les textes du parcours
 * chargés avec ce module) ou un libellé déjà traduit. Recette du 01/11/2026 :
 * traduite par la page d'inscription, la clé s'affichait brute.
 */
export function ArrivalC2Header({ recap, onModify }: { recap: string; onModify: () => void }) {
  const t = useArrivalT();
  const recapLabel = recap.startsWith("arrival.") ? t(recap) : recap;
  useArrivalViewed("C2");
  return (
    // Lot INS2 (24/11/2026, conseil du 23/11, décision 3) : au téléphone, le
    // surtitre se retire et le titre se resserre pour que « Créer mon compte »
    // passe au-dessus du bandeau cookies (805 px avant, sous 700 px visé à 390 × 844).
    // Lot INS4 (05/12/2026) : rappel du rôle resserré au téléphone (le lien
    // « Modifier » garde sa cible de 44 px).
    <div className="space-y-3 md:space-y-4" data-testid="arrival-c2">
      <p className="text-center text-sm text-muted-foreground">{t("arrival.c2.header")}</p>
      <div className="space-y-3">
        <div className="hidden md:block" data-testid="arrival-c2-eyebrow"><Eyebrow>{t("arrival.c2.eyebrow")}</Eyebrow></div>
        <h2 className="text-2xl md:text-3xl font-semibold">{t("arrival.c2.title")}</h2>
      </div>
      <div className="flex items-center justify-between rounded-xl bg-card px-4 py-1 md:py-3" data-testid="arrival-c2-recap">
        <span className="font-medium">{recapLabel}</span>
        <button type="button" onClick={onModify} className="arrival-link text-sm">{t("arrival.c2.modify")}</button>
      </div>
    </div>
  );
}

export function ArrivalC3({ email, onResend, resendDisabled, cooldown, onFixEmail }: {
  email: string; onResend: () => void; resendDisabled: boolean; cooldown: number; onFixEmail: () => void;
}) {
  const t = useArrivalT();
  useArrivalViewed("C3");
  const box = mailboxFor(email);
  return (
    <div className="space-y-5" data-testid="arrival-c3">
      <p className="text-center text-sm text-muted-foreground">{t("arrival.c3.header")}</p>
      <Gouache src={mailbox} size={180} />
      <div className="space-y-3">
        <Eyebrow>{t("arrival.c3.eyebrow")}</Eyebrow>
        <h2 className="text-3xl font-semibold">{t("arrival.c3.title")}</h2>
        <p className="text-foreground/80 break-words">
          <Trans i18nKey="arrival.c3.text" values={{ email }} />
        </p>
      </div>
      {box && (
        <a href={box.url} target="_blank" rel="noopener noreferrer"
          className="arrival-primary inline-flex items-center justify-center"
          onClick={() => { void trackEvent("signup_mailbox_opened", { source: "/inscription", metadata: { provider: box.provider } }); }}>
          {box.label}
        </a>
      )}
      <ol className="space-y-3 text-sm">
        {[t("arrival.c3.tip1"), t("arrival.c3.tip2")].map((tip, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-card font-semibold">{i + 1}</span>
            <span>{tip}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-col items-center gap-1">
        <button type="button" className="arrival-link text-sm" onClick={onResend} disabled={resendDisabled}>
          {cooldown > 0 ? t("arrival.c3.resend_wait", { s: cooldown }) : t("arrival.c3.resend")}
        </button>
        <button type="button" className="arrival-link text-sm" onClick={onFixEmail}>{t("arrival.c3.fix_email")}</button>
      </div>
    </div>
  );
}
