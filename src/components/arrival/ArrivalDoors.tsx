/**
 * Lot ARR1 (22/12/2026) : « Par quoi commence-t-on ? ». Trois portes au
 * premier pas (garde, coup de main, sortie), une seule ouverte à la fois,
 * sur place. Partagé par /arrivee/depart (propriétaire) et /arrivee/entraide.
 * Règles pures dans src/lib/arrivalDoors.ts.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Trans } from "@/i18n/react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { cityOf } from "@/lib/cityGrammar";
import { useOutingsEnabled } from "@/hooks/useOutingsEnabled";
import { fetchMyOutingAlertPreference, saveMyOutingAlertPreference } from "@/lib/outingsData";
import { HELP_IDEAS, OUTING_IDEAS, helpIdeaUrl, loadWishes, outingIdeaUrl, storeWishes, type ArrivalDoor, type ArrivalWish } from "@/lib/arrivalDoors";
import { SaveError, useArrivalT } from "./ArrivalUI";
const art = {
  garde: new URL("../../assets/aquarelles/univers-gardes-320.webp", import.meta.url).href,
  aide: new URL("../../assets/aquarelles/univers-entraide-320.webp", import.meta.url).href,
  sortie: new URL("../../assets/missions/spot-jeux-160.webp", import.meta.url).href,
  chat: new URL("../../assets/missions/spot-chat-160.webp", import.meta.url).href,
  chien: new URL("../../assets/missions/spot-chien-160.webp", import.meta.url).href,
  courses: new URL("../../assets/missions/spot-courses-160.webp", import.meta.url).href,
  trajet: new URL("../../assets/missions/spot-trajet-160.webp", import.meta.url).href,
  jardin: new URL("../../assets/missions/spot-jardin-160.webp", import.meta.url).href,
  balade: new URL("../../assets/missions/spot-bienetre-160.webp", import.meta.url).href,
  repas: new URL("../../assets/missions/spot-verger-160.webp", import.meta.url).href,
};
const IDEA_ART: Record<string, string | undefined> = {
  chat: art.chat, chien: art.chien, chiens: art.chien, courses: art.courses, trajet: art.trajet,
  jardin: art.jardin, jeux: art.sortie, balade: art.balade, repas: art.repas,
};

/** Envies cochées à l'inscription (appareil, sinon compte). null tant que rien n'est lu. */
export function useArrivalWishes(): ArrivalWish[] | null {
  const [wishes, setWishes] = useState<ArrivalWish[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadWishes(async () => (await supabase.auth.getSession()).data.session?.user?.user_metadata?.arrival_wishes)
      .then((w) => { if (!cancelled) setWishes(w); });
    return () => { cancelled = true; };
  }, []);
  return wishes;
}

export interface NearbyCount { count: number; radius: number }

export interface ArrivalDoorsProps {
  flow: "owner" | "entraide";
  /** Porte ouverte ; null : les trois sont fermées. */
  open: ArrivalDoor | null;
  onOpen: (d: ArrivalDoor) => void;
  city: string;
  nearby: Partial<Record<ArrivalDoor, NearbyCount | null>>;
  /** Périodes de départ, seulement pour un propriétaire (son logement est connu). */
  periods?: { value: string; label: string }[];
  onGarde: (period: string | null) => void;
  /** Destination du coup de main ou de la sortie. */
  onLeave: (to: string) => void;
}

export function ArrivalDoors({ flow, open, onOpen, city, nearby, periods, onGarde, onLeave }: ArrivalDoorsProps) {
  const t = useArrivalT();
  const outings = useOutingsEnabled();
  const [period, setPeriod] = useState("");
  const [help, setHelp] = useState("");
  const [outing, setOuting] = useState("");
  const [alert, setAlert] = useState<"idle" | "saving" | "done" | "failed">("idle");
  const seen = useRef(false);
  useEffect(() => {
    if (seen.current) return;
    seen.current = true;
    void trackEvent("arrival_doors_viewed", { source: "arrival", metadata: { flow, open } });
  }, [flow, open]);

  const doors = (["garde", "aide", "sortie"] as const).filter((d) => d !== "sortie" || outings.enabled);
  const pick = (d: ArrivalDoor) => {
    if (d === open) return;
    onOpen(d);
    void trackEvent("arrival_door_opened", { source: "arrival", metadata: { door: d, flow } });
  };
  const done = (d: ArrivalDoor, choice: string) => {
    void trackEvent("arrival_door_completed", { source: "arrival", metadata: { door: d, choice, flow } });
    if (d !== "garde") storeWishes([]);
  };
  const notify = async () => {
    setAlert("saving");
    const current = await fetchMyOutingAlertPreference().catch(() => null);
    const ok = await saveMyOutingAlertPreference({ enabled: true, radius: current?.radius ?? "15" }).catch(() => false);
    setAlert(ok ? "done" : "failed");
    if (ok) done("sortie", "alerte");
  };

  const near = open ? nearby[open] : null;
  const ideas = (list: readonly { key: string; label: string }[], value: string, set: (k: string) => void, label: string) => (
    <div className="space-y-2.5">
      <p id="arrival-ideas" className="font-semibold">{label}</p>
      <div role="radiogroup" aria-labelledby="arrival-ideas" className="grid grid-cols-2 gap-2 lg:grid-cols-3 lg:gap-3">
        {list.map((i) => (
          <button key={i.key} type="button" role="radio" aria-checked={value === i.key} onClick={() => set(i.key)}
            className="arrival-card arrival-idea flex min-h-[60px] items-center gap-2 px-2.5 py-1.5 text-left text-[15px] font-medium leading-tight">
            {IDEA_ART[i.key]
              ? <img src={IDEA_ART[i.key]} alt="" aria-hidden="true" width={44} height={44} className="h-11 w-11 shrink-0 object-contain" />
              : <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center text-[var(--arrival-green)]"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></span>}
            <span>{i.label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-3 lg:grid-cols-3 lg:gap-4" data-testid="arrival-doors">
        {doors.map((d) => (
          <button key={d} type="button" aria-expanded={open === d} data-open={open === d ? "true" : "false"} onClick={() => pick(d)} data-testid={`arrival-door-${d}`}
            className={`arrival-card arrival-door flex w-full items-center gap-3.5 px-4 text-left lg:flex-col lg:items-start lg:p-5 ${open ? "py-3.5" : "min-h-[128px] py-4"}`}>
            <img src={art[d]} alt="" aria-hidden="true" width={96} height={96}
              className={`shrink-0 object-contain lg:h-[120px] lg:w-[120px] ${open ? "h-[60px] w-[60px]" : "h-[92px] w-[92px]"}`} />
            <span className="min-w-0">
              <span className={`block font-semibold leading-tight lg:text-[21px] ${open ? "text-[17px]" : "text-[19px]"}`}>{t(`arrival.doors.${d}_title`)}</span>
              <span className={`mt-1 block leading-snug text-muted-foreground lg:text-base ${open ? "text-sm" : "text-[15px]"}`}>{t(`arrival.doors.${d}_text`)}</span>
            </span>
          </button>
        ))}
      </div>

      {open === "garde" && periods && (
        <div className="space-y-2.5">
          <p id="arrival-period" className="font-semibold">{t("arrival.doors.period")}</p>
          <div role="radiogroup" aria-labelledby="arrival-period" className="flex flex-wrap gap-2">
            {periods.map((p) => (
              <button key={p.value} type="button" role="radio" aria-checked={period === p.value} className="arrival-choice" onClick={() => setPeriod(p.value)}>{p.label}</button>
            ))}
          </div>
        </div>
      )}
      {open === "aide" && ideas(HELP_IDEAS, help, setHelp, t("arrival.doors.aide_ideas"))}
      {open === "sortie" && ideas(OUTING_IDEAS, outing, setOuting, t("arrival.doors.sortie_ideas"))}

      {near && city && (
        <p className="rounded-[14px] bg-[#E6EFE9] px-4 py-3.5 text-[15px] leading-normal text-[#235741]" data-testid="arrival-nearby">
          <Trans i18nKey={`arrival.doors.${open}_near`} values={{ count: near.count, radius: near.radius, de: cityOf(city) }} components={{ 1: <strong /> }} />
        </p>
      )}

      {open === "garde" && (
        <Button type="button" size="xl" className="w-full lg:w-[340px]" disabled={!!periods && !period}
          onClick={() => { done("garde", period || "sans_periode"); onGarde(period || null); }}>{t("arrival.p2.cta")}</Button>
      )}
      {open === "aide" && (
        <Button type="button" size="xl" className="w-full lg:w-[340px]" disabled={!help}
          onClick={() => { done("aide", help); onLeave(helpIdeaUrl(help)); }}>{t("arrival.doors.aide_cta")}</Button>
      )}
      {open === "sortie" && (
        <div className="space-y-2">
          <Button type="button" size="xl" className="w-full lg:w-[340px]" disabled={!outing}
            onClick={() => { done("sortie", outing); onLeave(outingIdeaUrl(outing)); }}>{t("arrival.doors.sortie_cta")}</Button>
          {alert === "done"
            ? <p role="status" className="py-2 text-center text-[15px] text-[#235741] lg:text-left">{t("arrival.doors.alert_done")}</p>
            : <p className="text-center lg:text-left"><button type="button" className="arrival-link text-[15px]" disabled={alert === "saving"} onClick={notify}>{t("arrival.doors.alert")}</button></p>}
          <SaveError show={alert === "failed"} />
        </div>
      )}
    </div>
  );
}

/**
 * Envies cochées à l'inscription par une personne passée d'abord par la
 * garde : proposées à la fin de son parcours. Rien de coché, rien d'affiché.
 */
export function ArrivalWishLinks() {
  const t = useArrivalT();
  const wishes = useArrivalWishes();
  if (!wishes?.length) return null;
  return (
    <section aria-labelledby="arrival-wishes" className="space-y-3" data-testid="arrival-wishes">
      <h2 id="arrival-wishes" className="text-xl font-semibold leading-snug">{t("arrival.doors.wishes_title")}</h2>
      {wishes.map((w) => (
        <Link key={w} to={w === "aide" ? "/petites-missions/creer" : "/sorties/proposer"} className="arrival-card flex items-center gap-3.5 px-4 py-3"
          onClick={() => { storeWishes([]); void trackEvent("arrival_door_completed", { source: "arrival", metadata: { door: w, choice: "envie", flow: "garde" } }); }}>
          <img src={art[w]} alt="" aria-hidden="true" width={56} height={56} className="h-14 w-14 shrink-0 object-contain" />
          <span className="min-w-0">
            <span className="block font-semibold">{t(`arrival.doors.${w}_cta`)}</span>
            <span className="block text-sm leading-snug text-muted-foreground">{t(`arrival.doors.${w}_text`)}</span>
          </span>
        </Link>
      ))}
    </section>
  );
}
