/** « À voir avec {prénom} » (lot FICHE1) : ce que l'annonce ne dit pas encore, pour un membre qui peut postuler. */
import type { SitAsk } from "@/lib/fiche1";
import { useWrittenLetter } from "@/lib/writtenLetter";

export default function SitAsksBlock({ asks, ownerName, phone, onApply }: {
  asks: SitAsk[]; ownerName: string; phone: boolean; onApply?: (opts?: { questions?: string[] }) => void;
}) {
  // Lot POST2 : les questions se touchent dans la candidature, la fiche les annonce.
  const inLetter = useWrittenLetter().on;
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-primary/5 p-5" data-testid="fiche1-asks">
      <h2 className={phone ? "m-0 font-heading text-[20px] font-semibold text-foreground" : "m-0 font-heading text-2xl font-bold text-foreground"}>
        {`À voir avec ${ownerName}`}
      </h2>
      <p className="m-0 text-[16px] text-foreground/85">
        {inLetter ? "L'annonce ne le dit pas encore. Vous pourrez le demander en postulant :" : "Posez-lui ces questions dans votre candidature :"}
      </p>
      <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[17px] leading-snug text-foreground">
        {asks.map((a) => (
          <li key={a.label} className="flex gap-2.5"><span aria-hidden="true" className="font-bold text-primary">·</span>{a.label}</li>
        ))}
      </ul>
      {!inLetter && (
        <button
          type="button"
          onClick={() => onApply?.({ questions: asks.map((a) => a.phrase) })}
          className="self-start min-h-[44px] text-[17px] font-semibold text-primary underline-offset-4 hover:underline"
          data-testid="fiche1-asks-add"
        >
          Postuler avec ces questions
        </button>
      )}
    </section>
  );
}
