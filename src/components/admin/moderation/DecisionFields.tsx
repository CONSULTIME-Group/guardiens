import { Textarea } from "@/components/ui/textarea";
import { ModerationRuleSelect } from "./ModerationRuleSelect";

/** Lot OUT2 : la règle et les faits, repris dans l'email de décision (CGU 14.5). */
export const DecisionFields = ({ id, ruleId, facts, onRule, onFacts, disabled, placeholder }: {
  id: string; ruleId: string; facts: string; onRule: (v: string) => void; onFacts: (v: string) => void; disabled?: boolean; placeholder?: string;
}) => (
  <div className="space-y-4">
    <div className="space-y-1.5">
      <label htmlFor={`${id}-rule`} className="text-base font-semibold text-foreground">Règle appliquée</label>
      <ModerationRuleSelect id={`${id}-rule`} value={ruleId} onChange={onRule} disabled={disabled} />
    </div>
    <div className="space-y-1.5">
      <label htmlFor={`${id}-facts`} className="text-base font-semibold text-foreground">Ce qui s'est passé, en une phrase</label>
      <Textarea id={`${id}-facts`} value={facts} onChange={(e) => onFacts(e.target.value)} rows={2} maxLength={500} disabled={disabled} className="text-base"
        placeholder={placeholder ?? "Par exemple : l'annonce indiquait un tarif à la nuit."} />
    </div>
  </div>
);
