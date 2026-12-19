import { useEffect, useId, useRef, useState } from "react";
import { formatFirstName } from "@/lib/formatFirstName";
import { Link } from "@/lib/router-compat";
import { useQueryClient } from "@tanstack/react-query";
import AlmaAvatar from "@/components/ai/alma/AlmaAvatar";
import { hasMoneyMention } from "@/lib/missionContentGuards";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { avatarImageUrl } from "@/lib/storageImage";
import { ChevronLeft } from "lucide-react";
import { pinceauProps } from "@/lib/lookPreview";
import { AIDE_CARD_EYEBROW, AIDE_CARD_LEAD, AIDE_CARD_TITLE } from "@/lib/depEntraide";
import { formatCityLabel } from "@/lib/cityLabel";

export const HELPS_WITH_EXAMPLES = [
  "Cueillir des fruits au verger",
  "Aider pour un dossier en ligne",
  "Promener un chien le week-end",
] as const;

export const HELPS_WITH_MONEY_MESSAGE = "Ici on s'échange des services : proposez plutôt un coup de main.";
export const HELPS_WITH_AVAILABILITY_NOTE =
  "Votre carte sera visible sur la page Entraide, et vous recevrez les besoins près de chez vous.";
export const HELPS_WITH_HELP_TEXT = "Elle apparaît avec votre prénom et votre ville sur la page Entraide.";
export const HELPS_WITH_CONFIRMATION = "Votre carte est complète. Les gens du coin vous voient maintenant.";

/** Lot LIS6 (14/12/2026, maquette « Phrase d'entraide · après » du canevas v5, « Oui » de Jérémie) : textes de l'écran au téléphone. */
export const LOOK_LINE_EYEBROW = "Votre carte d'entraide";
export const LOOK_LINE_TITLE = "Ce que vous aimez faire pour les autres";
export const LOOK_LINE_LEAD = "Votre carte s'affiche sur la page Entraide. Les membres près de chez vous vous écrivent quand ils ont besoin de vous.";
export const LOOK_LINE_PLACEHOLDER = "Par exemple : arroser un jardin, une partie de belote, aider à un déménagement";
export const LOOK_LINE_CTA = "Publier ma carte";

export type SaveLine = (text: string) => Promise<{ ok: boolean; reason?: string }>;

interface Props {
  firstName: string;
  initialValue?: string;
  onSave: SaveLine;
  source: "token" | "session";
  /** Allure « pinceau » au téléphone : une tâche, un écran. */
  look?: boolean;
  city?: string | null;
  avatarUrl?: string | null;
  /** Lot DEP-E3 : arrivée par « Proposer mon aide », l'en-tête le dit. */
  aide?: boolean;
}

/** Écran unique « Ma ligne d'entraide » : une question, un champ, un bouton. */
const HelpsWithLineForm = ({ firstName, initialValue = "", onSave, source, look = false, city, avatarUrl, aide = false }: Props) => {
  const queryClient = useQueryClient();
  const [value, setValue] = useState(initialValue);
  const [moneyShown, setMoneyShown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const savingRef = useRef(false);
  const ids = { title: useId(), field: useId(), help: useId(), count: useId(), msg: useId() };

  useEffect(() => { setValue(initialValue); }, [initialValue]);

  const checkMoney = (text: string) => {
    const bad = hasMoneyMention(text);
    if (bad && !moneyShown) trackEvent("helps_line_money_shown", { source, metadata: { mode: source } });
    setMoneyShown(bad);
    return bad;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (savingRef.current) return;
    const clean = value.trim();
    if (!clean) { fieldRef.current?.focus(); return; }
    if (checkMoney(clean)) { fieldRef.current?.focus(); return; }
    savingRef.current = true;
    setSaving(true);
    setError(null);
    const result = await onSave(clean);
    savingRef.current = false;
    setSaving(false);
    if (!result.ok) {
      if (result.reason === "money") { setMoneyShown(true); return; }
      setError(result.reason === "rate_limited"
        ? "Beaucoup d'essais en peu de temps. Réessayez dans quelques minutes."
        : "L'enregistrement reprend dans un instant. Réessayez.");
      return;
    }
    trackEvent("helps_line_saved", { source, metadata: { mode: source, length: clean.length } });
    void queryClient.invalidateQueries({ queryKey: ["nearby-helpers"] });
    void queryClient.invalidateQueries({ queryKey: ["helpers-proximity-count"] });
    setSaved(true);
  };

  const describedBy = [ids.help, ids.count, moneyShown ? ids.msg : null].filter(Boolean).join(" ");

  if (look) {
    const name = formatFirstName(firstName);
    const place = city ? formatCityLabel(city) : "";
    return (
      <div className="mx-auto flex w-full max-w-[36rem] flex-col gap-5 px-5 pb-48 pt-3" data-testid="helps-line-look">
        <Link to="/petites-missions" className="-ml-2 flex min-h-[48px] w-fit items-center gap-1 px-2 text-[17px] font-semibold text-foreground">
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          Entraide
        </Link>
        <header className="flex flex-col gap-2">
          <p className="m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">{aide ? AIDE_CARD_EYEBROW : LOOK_LINE_EYEBROW}</p>
          <h1 id={ids.title} className="m-0 font-heading text-[28px] font-semibold leading-tight text-foreground">{aide ? AIDE_CARD_TITLE : LOOK_LINE_TITLE}</h1>
          <p className="m-0 text-[17px] leading-relaxed text-muted-foreground">{aide ? AIDE_CARD_LEAD : LOOK_LINE_LEAD}</p>
        </header>
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4" data-testid="helps-line-preview" aria-hidden="true">
          {avatarUrl ? (
            <img src={avatarImageUrl(avatarUrl, 96)} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="h-12 w-12 shrink-0 rounded-full bg-muted" />
          )}
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-[16px] font-semibold text-foreground">{[name, place].filter(Boolean).join(" · ")}</span>
            <span className={cn("text-[17px] leading-snug", value.trim() ? "text-foreground" : "italic text-muted-foreground")}>
              {value.trim() || "Votre phrase s'affiche ici."}
            </span>
          </div>
        </div>
        {saved ? (
          <section aria-live="polite" className="flex flex-col gap-3">
            <p className="m-0 font-heading text-[20px] italic leading-snug text-foreground">{HELPS_WITH_CONFIRMATION}</p>
            <Link to="/petites-missions" className="flex min-h-[48px] items-center text-[17px] font-semibold text-primary underline underline-offset-4">Voir la page Entraide</Link>
            <button type="button" onClick={() => { setSaved(false); window.setTimeout(() => fieldRef.current?.focus(), 0); }} className="flex min-h-[48px] w-fit items-center text-[17px] font-semibold text-primary underline underline-offset-4">
              Modifier ma phrase
            </button>
          </section>
        ) : (
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <textarea
              ref={fieldRef}
              id={ids.field}
              aria-labelledby={ids.title}
              value={value}
              maxLength={200}
              rows={3}
              placeholder={LOOK_LINE_PLACEHOLDER}
              aria-describedby={describedBy}
              aria-invalid={moneyShown || undefined}
              onChange={(event) => { setValue(event.target.value); if (moneyShown) checkMoney(event.target.value); }}
              onBlur={(event) => { if (event.target.value.trim()) checkMoney(event.target.value); }}
              className="block w-full resize-none rounded-[12px] border border-border bg-card px-4 py-3 text-[17px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <span id={ids.count} className="sr-only">{value.length} sur 200 signes</span>
            <span id={ids.help} className="sr-only">{HELPS_WITH_HELP_TEXT}</span>
            <p id={ids.msg} aria-live="polite" className={cn("text-[16px] text-secondary", moneyShown ? "m-0" : "sr-only")}>
              {moneyShown ? HELPS_WITH_MONEY_MESSAGE : ""}
            </p>
            <div className="flex flex-wrap gap-2">
              {HELPS_WITH_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  aria-label={`Écrire l'exemple : ${example}`}
                  onClick={() => { setValue(example); setMoneyShown(false); trackEvent("helps_line_example_clicked", { source, metadata: { example } }); }}
                  className="inline-flex min-h-[48px] items-center rounded-full border border-border bg-card px-4 text-[16px] font-medium text-foreground"
                >
                  {example}
                </button>
              ))}
            </div>
            {error && <p role="alert" className="m-0 text-[16px] text-secondary">{error}</p>}
            <div className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] z-40 border-t border-border bg-background/95 px-5 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3">
              <button
                type="submit"
                disabled={saving}
                aria-busy={saving}
                {...pinceauProps(LOOK_LINE_CTA)}
                className="mx-auto flex min-h-[52px] w-full max-w-[36rem] items-center justify-center rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground disabled:opacity-70"
              >
                {saving ? "Enregistrement en cours..." : LOOK_LINE_CTA}
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[36rem] flex-col gap-[52px] px-5 py-10 sm:py-16">
      <header>
        <p className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[2px] text-secondary">
          <span aria-hidden="true" className="block h-px w-5 bg-secondary" />
          Entraide
        </p>
        <h1 id={ids.title} className="mt-3 font-heading text-[1.75rem] font-semibold leading-tight text-foreground sm:text-4xl">
          {aide ? AIDE_CARD_TITLE : "Ce que vous aimez faire, en une phrase"}
        </h1>
        <p className="mt-3 font-body text-base text-muted-foreground">
          {aide ? AIDE_CARD_LEAD : formatFirstName(firstName)
            ? `Bonjour ${formatFirstName(firstName)}. Se rendre utile, c'est aussi se faire du bien : une phrase suffit pour commencer.`
            : "Se rendre utile, c'est aussi se faire du bien : une phrase suffit pour commencer."}
        </p>
      </header>

      {saved ? (
        <section aria-live="polite" className="flex flex-col gap-6">
          <div className="flex items-start gap-[14px] rounded-2xl border border-dashed border-border bg-card p-[18px]">
            <div
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-border"
              style={{ background: "radial-gradient(circle at 35% 30%, hsl(var(--card)) 0%, hsl(var(--primary) / 0.12) 100%)" }}
            >
              <AlmaAvatar size={32} mood="gentle" aria-hidden={true} />
            </div>
            <p className="font-heading text-lg italic leading-snug text-foreground">{HELPS_WITH_CONFIRMATION}</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/petites-missions" className="inline-flex min-h-[44px] items-center font-medium text-primary underline-offset-4 hover:underline">
              Voir la page Entraide
            </Link>
            <button
              type="button"
              onClick={() => { setSaved(false); window.setTimeout(() => fieldRef.current?.focus(), 0); }}
              className="inline-flex min-h-[44px] items-center font-medium text-primary underline-offset-4 hover:underline"
            >
              Modifier ma phrase
            </button>
          </div>
        </section>
      ) : (
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <div>
            <textarea
              ref={fieldRef}
              id={ids.field}
              aria-labelledby={ids.title}
              value={value}
              maxLength={200}
              rows={3}
              aria-describedby={describedBy}
              aria-invalid={moneyShown || undefined}
              onChange={(event) => {
                setValue(event.target.value);
                if (moneyShown) checkMoney(event.target.value);
              }}
              onBlur={(event) => { if (event.target.value.trim()) checkMoney(event.target.value); }}
              className="mt-2 block w-full resize-none rounded-[12px] border border-border bg-accent px-4 py-3 font-body text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <div className="mt-2 flex items-start justify-between gap-4">
              <p id={ids.help} className="text-sm text-muted-foreground">{HELPS_WITH_HELP_TEXT}</p>
              <span id={ids.count} className="shrink-0 text-xs text-muted-foreground">{value.length}/200</span>
            </div>
            <p id={ids.msg} aria-live="polite" className={cn("text-sm text-secondary", moneyShown ? "mt-2" : "sr-only")}>
              {moneyShown ? HELPS_WITH_MONEY_MESSAGE : ""}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {HELPS_WITH_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  aria-label={`Écrire l'exemple : ${example}`}
                  onClick={() => {
                    setValue(example);
                    setMoneyShown(false);
                    trackEvent("helps_line_example_clicked", { source, metadata: { example } });
                    fieldRef.current?.focus();
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-full bg-primary/10 px-4 text-sm font-medium text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
          {error && <p role="alert" className="text-sm text-secondary">{error}</p>}
          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-primary px-6 font-body text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-70 motion-reduce:transition-none sm:w-auto sm:self-start"
            >
              {saving ? "Enregistrement en cours..." : "Je l'enregistre"}
            </button>
            {!aide && <p className="font-body text-sm text-muted-foreground">{HELPS_WITH_AVAILABILITY_NOTE}</p>}
          </div>
        </form>
      )}
    </div>
  );
};

export default HelpsWithLineForm;
