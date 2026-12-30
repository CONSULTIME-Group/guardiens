import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ASSOCIATION_RHYTHMS } from "@/lib/associationRhythm";
import type { AssociationNeedDetail } from "@/components/associations/types";

/** Champs du lot ASSO-5a : temps demandé, phrase courte, missions, secteur. */
export default function AssociationNeedTimeFields({
  need,
  onChange,
}: {
  need: AssociationNeedDetail;
  onChange: (changes: Partial<AssociationNeedDetail>) => void;
}) {
  return (
    <>
      <select
        aria-label="Temps demandé"
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        value={need.rhythm ?? ""}
        onChange={(e) => onChange({ rhythm: e.target.value || null })}
      >
        <option value="">Temps demandé : inconnu</option>
        {ASSOCIATION_RHYTHMS.map((r) => (
          <option key={r.key} value={r.key}>{r.label}</option>
        ))}
      </select>
      <Input
        value={need.summary ?? ""}
        placeholder="Phrase courte de la liste : ce que l'on y fait"
        onChange={(e) => onChange({ summary: e.target.value })}
      />
      <Textarea
        rows={3}
        value={(need.tasks ?? []).join("\n")}
        placeholder="Missions, une par ligne"
        onChange={(e) => onChange({ tasks: e.target.value.split("\n") })}
        onBlur={() => onChange({ tasks: (need.tasks ?? []).map((t) => t.trim()).filter(Boolean) })}
      />
      <Input
        value={(need.areas ?? []).join(", ")}
        placeholder="Autres départements, par code (ex. 38, 26)"
        onChange={(e) => onChange({ areas: e.target.value.split(",").map((c) => c.trimStart().toUpperCase()) })}
        onBlur={() => onChange({ areas: (need.areas ?? []).map((c) => c.trim()).filter(Boolean) })}
      />
      <label className="flex min-h-10 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={need.nationwide === true}
          onChange={(e) => onChange({ nationwide: e.target.checked })}
        />
        Accueille dans toute la France
      </label>
    </>
  );
}
