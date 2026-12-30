/** Lot ALM14 : Alma sur l'accueil, sous l'action principale. On lui parle avec ses mots, la conversation s'ouvre. */
import { useEffect, useRef } from "react";
import { Mic } from "lucide-react";
import { useAlmaFirstMeeting } from "@/hooks/useAlmaFirstMeeting";
import { useAlmaQuiet } from "@/hooks/useAlmaQuiet";
import { openAlmaDock } from "@/lib/alma/dock-events";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { shiftDays } from "@/lib/dashboardStory";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import face from "@/assets/aquarelles/alma-tete-156.webp";
import { trackHome } from "./parts";

export type AlmaHomeMoment = "start" | "draft" | "candidates" | "online" | "guard" | "search" | "profile";

/** Une phrase et un exemple par situation. L'exemple de dates part toujours d'un départ à venir. */
export function almaHomeWords(moment: AlmaHomeMoment, today: string): { line: string; example: string } {
  switch (moment) {
    case "start": {
      const range = formatDateRangeFr(shiftDays(today, 45), shiftDays(today, 52))?.replace(/ \d{4}/g, "") ?? "";
      return { line: "Ou dites-le-moi avec vos mots. Je prépare l'annonce, vous la relisez.", example: range ? `Je pars ${range}` : "Je pars bientôt" };
    }
    case "draft": return { line: "On termine votre annonce ensemble ? Dites-moi où ça coince.", example: "Que manque-t-il à mon annonce ?" };
    case "candidates": return { line: "Vous hésitez ? On peut en parler avant de répondre.", example: "Que demander avant de choisir ?" };
    case "online": return { line: "Je regarde votre annonce avec vous, si vous voulez.", example: "Comment la rendre plus belle ?" };
    case "guard": return { line: "Une question avant la garde ? On la prépare ensemble.", example: "Qu'est-ce que je prépare ?" };
    case "profile": return { line: "Une photo qui coince, une phrase à trouver ? Je suis là.", example: "Que dire pour me présenter ?" };
    default: return { line: "Une autre région, d'autres dates ? Dites-le-moi, je cherche.", example: "Une garde en Savoie" };
  }
}

export default function AlmaHomeLine({ moment, today, space, className, preview = false }: { moment: AlmaHomeMoment; today: string; space: "owner" | "sitter"; className?: string; /** Aperçu admin : rien ne s'écrit. */ preview?: boolean }) {
  const { quiet, loading } = useAlmaQuiet();
  const { shouldShow: first, recordSeen } = useAlmaFirstMeeting();
  const seen = useRef(false);
  const meet = first && !loading && !quiet && !preview;
  useEffect(() => {
    if (!meet || seen.current) return;
    seen.current = true;
    recordSeen();
    void trackEvent("alma_dashboard_first_meeting_seen", { metadata: { role: space } });
  }, [meet, recordSeen, space]);

  if (quiet) return null;
  const { line, example } = almaHomeWords(moment, today);
  return (
    <section aria-label="Alma" data-testid="alma-home-line" className={cn("mt-6 flex max-w-[560px] items-start gap-3", loading && "invisible", className)}>
      <img src={face} alt="" width={60} height={60} className="h-[60px] w-[60px] shrink-0 rounded-full" />
      <div className="min-w-0 flex-1">
        <p className="m-0 text-[17px] leading-snug text-foreground">{meet ? `Bonjour, moi c'est Alma. ${line}` : line}</p>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Écrire à Alma. Exemple : ${example}`}
          onClick={(e) => { trackHome(space, `alma_${moment}`); openAlmaDock({ origin: "home", placeholder: example, trigger: e.currentTarget }); }}
          className="mt-2.5 flex min-h-[52px] w-full items-center justify-between gap-2 rounded-full border border-[#A89A85] bg-card pl-[18px] pr-4 text-left text-[16px] text-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="min-w-0 truncate">{example}</span>
          <Mic className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        </button>
        <p className="m-0 mt-1.5 text-[14px] text-muted-foreground">Alma, compagne IA de Guardiens</p>
      </div>
    </section>
  );
}
