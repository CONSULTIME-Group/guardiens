/**
 * Lot FICHE2 (16/12/2026) : « Avant la garde » du gardien retenu, quatre
 * lignes. Mêmes repères que PostConfirmationChecklist (stockage local
 * checklist_{garde}_{membre}, identifiants read_guide, message_owner,
 * phone_call, plan_travel) pour garder ce que le gardien a déjà coché.
 * Choix 1 : sans guide de la maison, « Demander le guide à {prénom} ».
 */
import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { markHouseGuideRead } from "@/lib/houseGuideRead";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type StepId = "read_guide" | "message_owner" | "phone_call" | "plan_travel";

interface Props {
  sitId: string;
  propertyId: string | null | undefined;
  userId: string;
  ownerFirstName: string;
  ownerCity?: string | null;
  /** Le guide existe : vrai, faux, ou null tant que la lecture n'est pas faite. */
  guideExists: boolean | null;
  onWriteArrival: () => void;
  onAskGuide: () => void;
}

export const BEFORE_STEPS_TITLE = "Avant la garde";

export default function Fiche2BeforeSteps({ sitId, propertyId, userId, ownerFirstName, ownerCity, guideExists, onWriteArrival, onAskGuide }: Props) {
  const key = `checklist_${sitId}_${userId}`;
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) setChecked(JSON.parse(saved));
    } catch {
      /* stockage indisponible */
    }
  }, [key]);

  const mark = (id: StepId, value?: boolean) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: value ?? !prev[id] };
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* stockage indisponible */
      }
      return next;
    });
  };

  const guideHref = propertyId ? `/house-guide/${propertyId}` : null;
  const route = ownerCity
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ownerCity)}`
    : null;

  const Row = ({
    id,
    title,
    sub,
    action,
  }: {
    id: StepId;
    title: string;
    sub: string;
    action?: React.ReactNode;
  }) => {
    const done = !!checked[id];
    return (
      <div className="flex gap-3 border-t border-border py-3" data-testid={`fiche2-step-${id}`}>
        <button
          type="button"
          onClick={() => mark(id)}
          aria-pressed={done}
          aria-label={done ? `${title} : fait` : `${title} : à faire`}
          className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2",
            done ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 bg-card",
          )}
        >
          {done && <Check className="h-4 w-4" aria-hidden="true" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className={cn("text-[17px] font-semibold leading-snug", done && "text-muted-foreground")}>{title}</p>
          <p className="mt-0.5 text-[15px] leading-snug text-muted-foreground">{sub}</p>
          {action && <div className="mt-1">{action}</div>}
        </div>
      </div>
    );
  };

  const linkCls = "inline-flex min-h-[40px] items-center text-[16px] font-semibold text-primary hover:underline underline-offset-4";

  return (
    <section className="mb-8" aria-labelledby="fiche2-steps-title" data-testid="fiche2-before-steps">
      <h2 id="fiche2-steps-title" className="mb-1 font-heading text-[21px] font-semibold">
        {BEFORE_STEPS_TITLE}
      </h2>
      {guideExists === false ? (
        <Row
          id="read_guide"
          title={`${ownerFirstName} prépare le guide de la maison`}
          sub="Adresse exacte, codes, wifi, vétérinaire et urgences"
          action={
            <button type="button" className={linkCls} onClick={onAskGuide} data-testid="fiche2-ask-guide">
              Demander le guide à {ownerFirstName}
            </button>
          }
        />
      ) : (
        <Row
          id="read_guide"
          title="Lire le guide de la maison"
          sub="Adresse exacte, codes, wifi, vétérinaire et urgences"
          action={
            guideHref && guideExists ? (
              <Link
                to={guideHref}
                className={linkCls}
                onClick={() => {
                  mark("read_guide", true);
                  trackEvent("fiche2_guide_opened", { source: "sit_detail", metadata: { sit_id: sitId } });
                  if (propertyId) void markHouseGuideRead(propertyId);
                }}
              >
                Ouvrir le guide
              </Link>
            ) : null
          }
        />
      )}
      <Row
        id="message_owner"
        title={`Écrire à ${ownerFirstName} pour l'arrivée`}
        sub="L'heure, la remise des clés, les dernières consignes"
        action={
          <button
            type="button"
            className={linkCls}
            onClick={() => {
              onWriteArrival();
            }}
          >
            Préparer mon arrivée
          </button>
        }
      />
      <Row id="phone_call" title="Un appel ou une rencontre, si vous le souhaitez" sub="Facultatif, à voir ensemble" />
      <Row
        id="plan_travel"
        title="Organiser le trajet"
        sub="L'itinéraire depuis chez vous"
        action={
          route ? (
            <a href={route} target="_blank" rel="noopener noreferrer" className={linkCls}>
              Voir l'itinéraire
            </a>
          ) : null
        }
      />
    </section>
  );
}

/** Lecture de l'existence du guide de la maison (null tant qu'elle n'est pas faite). */
export function useHouseGuideExists(propertyId: string | null | undefined, enabled: boolean): boolean | null {
  const [exists, setExists] = useState<boolean | null>(null);
  useEffect(() => {
    if (!enabled || !propertyId) return;
    let alive = true;
    void (async () => {
      try {
        const { data } = await supabase.from("house_guides").select("id").eq("property_id", propertyId).maybeSingle();
        if (alive) setExists(!!data);
      } catch {
        if (alive) setExists(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, [propertyId, enabled]);
  return exists;
}
