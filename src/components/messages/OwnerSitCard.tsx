/**
 * Lot ECH2 : un propriétaire écrit à un gardien alors qu'il a une annonce ouverte.
 * Le gardien lit l'annonce en tête de la conversation et postule de là.
 * Sa réponse reste libre, en dessous.
 */
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { exactDates, sitHref } from "@/lib/fiche/regles";
import { useOpenSitForSitter } from "@/hooks/useOpenSitForSitter";

interface Props {
  ownerId: string | null;
  sitterId: string | null;
  ownerFirstName: string;
}

export default function OwnerSitCard({ ownerId, sitterId, ownerFirstName }: Props) {
  const { data: sit, isSuccess } = useOpenSitForSitter(ownerId, sitterId, true);
  // Rien tant que la réponse n'est pas connue : la phrase dirait le contraire de la carte.
  if (!isSuccess) return null;

  if (!sit) {
    return (
      <div className="px-3 py-2 md:px-4 md:py-3 bg-background border-b border-dashed border-border">
        <p className="mx-auto max-w-[80%] text-center font-heading italic text-[12.5px] leading-relaxed text-muted-foreground">
          {`${ownerFirstName || "Ce propriétaire"} vous a contacté en amont d'une éventuelle annonce.`}
        </p>
      </div>
    );
  }

  const place = [exactDates(sit.start_date, sit.end_date), sit.city ? `à ${sit.city}` : null].filter(Boolean).join(", ");
  return (
    <section aria-label={ownerFirstName ? `L'annonce de ${ownerFirstName}` : "Son annonce"} className="border-b border-border bg-background px-3 py-2.5 md:px-4 md:py-3">
      <div className="mx-auto max-w-2xl rounded-lg border border-l-4 border-border border-l-primary bg-card px-4 py-3 md:flex md:items-center md:gap-5">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-secondary">{ownerFirstName ? `L'annonce de ${ownerFirstName}` : "Son annonce"}</p>
          <p className="mt-0.5 line-clamp-2 font-heading text-[17px] font-semibold leading-snug text-foreground">{sit.title || "Une maison à garder"}</p>
          {place && <p className="mt-0.5 text-[14px] text-muted-foreground first-letter:uppercase">{place}</p>}
          {sit.applied && <p className="mt-1 text-[14px] text-foreground">Vous avez déjà postulé.</p>}
        </div>
        <div className="mt-2 flex items-center gap-4 md:mt-0 md:shrink-0">
          {!sit.applied && (
            <Button asChild>
              <Link to={`/sits/${sit.id}?espace=gardien&postuler=1`}>Postuler</Link>
            </Button>
          )}
          <Link to={sit.applied ? `/sits/${sit.id}` : sitHref(sit)} className="inline-flex min-h-11 items-center text-[15px] font-medium text-primary underline underline-offset-4">Voir l'annonce</Link>
        </div>
      </div>
    </section>
  );
}
