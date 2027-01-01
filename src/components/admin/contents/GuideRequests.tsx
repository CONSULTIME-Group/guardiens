/** Lot OUT4 : les guides demandés par une annonce, à créer ou à écarter. Partagé par « Contenus » et « Guides locaux ». */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useContentActions } from "@/hooks/useContents";
import { guideTitle, type GuideRequest } from "@/lib/admin/contents";

export const DecisionLine = ({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) => (
  <li className="flex flex-col items-start gap-x-7 gap-y-3 py-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0"><p className="text-[17px] font-semibold text-foreground">{title}</p><p className="mt-0.5 text-[15px] leading-normal text-muted-foreground">{text}</p></div>
    {children && <div className="flex shrink-0 flex-wrap gap-2">{children}</div>}
  </li>
);
export const PILL = "min-h-12 rounded-full px-5 text-base font-semibold";

export const GuideRequestLines = ({ guides }: { guides: GuideRequest[] }) => {
  const { createGuide, dismissGuide } = useContentActions();
  const [busy, setBusy] = useState<string | null>(null);
  // Pays, code postal et lieu du propriétaire : la bonne commune, homonymes compris (lot GL).
  const places = useQuery({
    queryKey: ["admin-guide-requests", guides.map((g) => g.id).join(",")],
    enabled: guides.length > 0,
    queryFn: async () => {
      const { data, error } = await (supabase.from("guide_requests" as never) as any).select("id, postal_code, latitude, longitude").in("id", guides.map((g) => g.id));
      if (error) throw error;
      return data as { id: string; postal_code: string | null; latitude: number | null; longitude: number | null }[];
    },
  });
  const create = async (g: GuideRequest) => {
    const p = places.data?.find((x) => x.id === g.id);
    setBusy(g.id);
    await createGuide({ city: g.city, country: g.country, postalCode: p?.postal_code ?? undefined, latitude: p?.latitude, longitude: p?.longitude });
    setBusy(null);
  };
  return (
    <>
      {guides.map((g) => (
        <DecisionLine key={g.id} title={guideTitle(g)}
          text={g.creating ? "Guide lancé. Une fois ses lieux trouvés, il attend la relecture du matin avant d'être en ligne."
            : `${g.sits === 1 ? "Une annonce en ligne." : `${g.sits} annonces en ligne.`} Les guides français se créent seuls, l'étranger attend votre accord.`}>
          {!g.creating && (
            <>
              <Button variant="outline" className={PILL} disabled={!!busy || !places.data} onClick={() => void create(g)}>{busy === g.id ? "Création…" : "Créer le guide"}</Button>
              <ConfirmDialog
                trigger={<Button variant="outline" className={PILL} disabled={!!busy}>Écarter</Button>}
                title="Écarter cette demande ?"
                description={`La demande pour ${g.city} quitte la liste. Un guide peut toujours être créé depuis « Guides locaux ».`}
                confirmLabel="Écarter"
                onConfirm={() => dismissGuide(g)}
              />
            </>
          )}
        </DecisionLine>
      ))}
    </>
  );
};
