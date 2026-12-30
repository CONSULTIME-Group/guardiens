/** Lot ALM14 : remplace « Masquer Alma » et les quatre rythmes. On choisit quand elle parle, elle reste toujours joignable. */
import { useAlmaFrequency } from "@/hooks/useAlmaFrequency";
import { trackEvent } from "@/lib/analytics";

const CHOICES = [
  { key: "utile", title: "Quand j'ai quelque chose pour vous", hint: "Un conseil, une idée, une garde qui vous ressemble. Une fois par visite, au plus." },
  { key: "venir", title: "Quand je viens vous voir", hint: "Je reste en haut de l'écran, et je vous laisse tranquille." },
] as const;

export default function AlmaSpeakChoice({ source }: { source: "reglages" | "conversation" }) {
  const { frequency, loading, setFrequency } = useAlmaFrequency();
  const current = frequency === "silent" ? "venir" : "utile";
  const choose = (key: (typeof CHOICES)[number]["key"]) => {
    if (key === current) return;
    const next = key === "venir" ? "silent" : "balanced";
    void setFrequency(next);
    void trackEvent("alma_frequency_changed", { metadata: { from: frequency, to: next, source } });
  };
  return (
    <fieldset className="m-0 border-0 p-0" aria-busy={loading} data-testid="alma-speak-choice">
      <legend className="p-0 font-heading text-[20px] font-semibold leading-tight text-foreground">Quand voulez-vous que je vous parle ?</legend>
      <div className="mt-2">
        {CHOICES.map((c) => (
          <label key={c.key} className="flex cursor-pointer items-start gap-3.5 border-b border-border py-3.5">
            <input type="radio" name={`alma-parole-${source}`} disabled={loading} checked={!loading && current === c.key} onChange={() => choose(c.key)} className="mt-0.5 h-6 w-6 shrink-0 accent-primary" />
            <span>
              <span className="block text-[17px] font-semibold leading-snug text-foreground">{c.title}</span>
              <span className="mt-0.5 block text-[15px] leading-snug text-foreground/75">{c.hint}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
