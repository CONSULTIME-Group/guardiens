/** Lot ALM7 : « Et pendant ce temps, chez vous ? ». Le gardien retenu ouvre sa maison aux mêmes dates. */
import { useEffect, useRef, useState } from "react";
import arrivee from "@/assets/aquarelles/final-arrivee-450.webp";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { useNavigate } from "@/lib/router-compat";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { circlePath, closeCircle, type CircleGuard } from "@/lib/almaIdeas";
import { AlmaCardHead, almaFrameClass, almaLinkClass } from "./AlmaIdeaCard";

export default function AlmaCircleCard({ userId, guard, rail }: { userId: string; guard: CircleGuard; rail?: boolean }) {
  const [closed, setClosed] = useState(false);
  const navigate = useNavigate();
  const seen = useRef(false);
  const track = (name: "alma_circle_shown" | "alma_circle_opened" | "alma_circle_closed") => void trackEvent(name, { source: "alma_accueil", metadata: { sit_id: guard.id } });
  useEffect(() => {
    if (seen.current) return;
    seen.current = true;
    track("alma_circle_shown");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (closed) return <p role="status" className={`${almaFrameClass(rail)} text-[16px] leading-[1.5] text-foreground/85`}>Entendu, votre maison reste fermée. Belle garde !</p>;

  return (
    <section aria-label="Alma propose" data-testid="alma-circle" className={almaFrameClass(rail)}>
      <AlmaCardHead>{"Et pendant ce temps, chez vous\u00a0?"}</AlmaCardHead>
      <img src={arrivee} alt="" width={210} height={180} loading="lazy" decoding="async" className="mx-auto mt-[14px] h-[180px] w-[210px] object-contain" />
      <h2 className={`mt-[14px] font-heading font-semibold leading-[1.25] text-foreground ${rail ? "text-[22px]" : "text-[24px]"}`}>Votre maison peut accueillir un gardien à son tour.</h2>
      <p className="mt-[10px] text-[16px] leading-[1.55] text-foreground/85">
        Vous veillez sur une maison {formatDateRangeFr(guard.start_date ?? null, guard.end_date ?? null)}, quelqu'un veille sur la vôtre. Il ouvrira peut-être sa porte au suivant : le cercle commence ici.
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={() => { track("alma_circle_opened"); navigate(circlePath({ start_date: guard.start_date!, end_date: guard.end_date! })); }}
        className="mt-[16px] h-auto min-h-[48px] whitespace-normal rounded-full border-primary px-[22px] text-[16px] font-semibold text-primary"
      >
        Ouvrir ma maison à ces dates
      </Button>
      <p className="mt-[12px] text-[14px] leading-[1.5] text-muted-foreground">Avec ou sans animaux. Vous choisissez la personne, et votre bailleur donne son accord si vous êtes locataire.</p>
      <button type="button" onClick={() => { closeCircle(userId, guard.id); track("alma_circle_closed"); setClosed(true); }} className={almaLinkClass}>Je préfère la garder fermée</button>
    </section>
  );
}
