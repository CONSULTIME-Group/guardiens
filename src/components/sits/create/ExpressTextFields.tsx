/** Titre, motif du départ et attentes : mêmes champs dans l'écran express et avec Alma (lot ALP1). */
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trackEvent } from "@/lib/analytics";
import { ALL_EXPRESS_REASONS } from "@/lib/sitExpress";
import { MAX_TITLE_LENGTH } from "@/lib/sitPublishRules";
import { REASON_CHIPS, reasonIsReplaceable } from "@/lib/sitStory";
import type { CreateSitExpressProps } from "./CreateSitExpress";

type Props = Pick<CreateSitExpressProps, "title" | "onTitle" | "absenceReason" | "onAbsenceReason" | "sitterExpectations" | "onSitterExpectations" | "moderationNotice">;

export default function ExpressTextFields(p: Props) {
  return (
    <>
      <div>
        <Label htmlFor="express-title" className="mb-1 block text-sm">Titre</Label>
        <Input id="express-title" value={p.title} maxLength={MAX_TITLE_LENGTH} className="h-12 text-base" onChange={(e) => p.onTitle(e.target.value)} />
        {p.moderationNotice?.("title")}
      </div>
      <div>
        <Label htmlFor="express-reason" className="mb-1 block text-sm">Pourquoi vous partez</Label>
        {/* Lot DEP4 : le motif en une touche, la phrase reste modifiable. */}
        <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Motif du départ" data-testid="express-reason-chips">
          {REASON_CHIPS.map((c) => {
            const on = c.sentence !== "" && p.absenceReason.trim() === c.sentence;
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={on}
                data-testid={`express-reason-${c.key}`}
                className={`min-h-[42px] rounded-full border-[1.5px] px-4 text-[15px] font-medium transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/60"}`}
                onClick={() => {
                  void trackEvent("sits_express_reason_chip", { source: "/sits/create", metadata: { chip: c.key } });
                  if (c.sentence && reasonIsReplaceable(p.absenceReason, ALL_EXPRESS_REASONS)) p.onAbsenceReason(c.sentence);
                  if (!c.sentence) document.getElementById("express-reason")?.focus();
                }}
              >
                {c.label}
              </button>
            );
          })}
        </div>
        <Textarea id="express-reason" value={p.absenceReason} className="min-h-[72px] text-base" onChange={(e) => p.onAbsenceReason(e.target.value)} />
        {p.moderationNotice?.("absenceReason")}
      </div>
      <div>
        <Label htmlFor="express-expect" className="mb-1 block text-sm">Ce que vous attendez du gardien</Label>
        <Textarea id="express-expect" value={p.sitterExpectations} className="min-h-[96px] text-base" onChange={(e) => p.onSitterExpectations(e.target.value)} />
        {p.moderationNotice?.("sitterExpectations")}
      </div>
    </>
  );
}
