import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { toast } from "sonner";
import { Link, useSearchParams } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import OwnerLocationPicker from "@/components/search/header/OwnerLocationPicker";
import { Skeleton } from "@/components/ui/skeleton";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { trackEvent } from "@/lib/analytics";
import { ofCity } from "../../../supabase/functions/_shared/bro1-copy.ts";
import { geocodeCity } from "@/lib/geocode";
import { markMilestone, skipMilestones } from "@/lib/perfMarks";
import { fromGeoApiGouv, fromPhoton, type PlaceSuggestion } from "@/lib/sitterSearch";
import { useHydrated } from "@/lib/ssr/sink";
import { avatarImageUrl } from "@/lib/storageImage";
import { VISITOR_READ_PATH } from "@/lib/visitorReads";
import type { VisitorSitter, VisitorSitters } from "@/lib/visitorSitters";

/**
 * Lot RCH14 (31/12/2026, maquette acceptée par Jérémie) : /recherche-gardiens sans compte.
 * Six profils, puis un flou dessiné et l'inscription. Le serveur choisit et ne rend rien d'autre
 * (src/lib/visitorSitters.ts) : aucune donnée de membre n'est cachée derrière le flou.
 */
const nf = new Intl.NumberFormat("fr-FR");
const gardiens = (n: number) => `${nf.format(n)} gardien${n > 1 ? "s" : ""}`;
const LINK = "inline-flex min-h-11 items-center justify-center text-[17px] font-semibold text-primary underline underline-offset-4";
const PILL = "inline-flex min-h-[52px] items-center justify-center rounded-full bg-primary px-7 text-[18px] font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const GRID = "flex flex-col md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-3";
const CARD = "flex items-start gap-3.5 py-4 md:gap-[18px] md:rounded-[20px] md:border md:border-border md:bg-card md:p-[22px]";

export async function readVisitorSitters(ville: string, center: { lat: number; lng: number } | null): Promise<VisitorSitters | "unknown"> {
  const point = ville ? center ?? (await geocodeCity(ville)) : null;
  if (ville && !point) return "unknown";
  const res = await fetch(`${VISITOR_READ_PATH}/proches${point ? `?lat=${point.lat.toFixed(2)}&lng=${point.lng.toFixed(2)}` : ""}`, { credentials: "omit" });
  if (!res.ok) throw new Error(`gardiens à proximité : ${res.status}`);
  return res.json();
}

async function suggestPlaces(q: string): Promise<PlaceSuggestion[]> {
  const read = (url: string) => fetch(url).then((r) => r.json());
  const [fr, world] = await Promise.all([
    read(`https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(q)}&fields=nom,codesPostaux,centre&boost=population&limit=5`).then(fromGeoApiGouv).catch(() => []),
    read(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=15&lang=fr&layer=city&layer=locality&layer=district`).then((j) => fromPhoton(j, null)).catch(() => []),
  ]);
  return [...fr, ...world.filter((p) => p.country !== "FR")].slice(0, 8);
}

function SitterCard({ sitter, last }: { sitter: VisitorSitter; last: boolean }) {
  return (
    <Link
      to={`/gardiens/${sitter.id}`}
      rel="nofollow"
      data-testid="visitor-sitter"
      className={`${CARD} text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${last ? "" : "border-b border-border"}`}
    >
      {sitter.photo ? (
        <img src={avatarImageUrl(sitter.photo, 192)} alt="" width={96} height={96} decoding="async" className="h-16 w-16 shrink-0 rounded-full object-cover md:h-24 md:w-24" />
      ) : (
        <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-2xl font-semibold text-primary md:h-24 md:w-24">
          {sitter.firstName.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-heading text-[20px] font-semibold leading-tight md:text-[22px]">{sitter.firstName}</span>
        {sitter.city && <span className="text-[16px] text-muted-foreground">{sitter.city}</span>}
        {sitter.line && <span className="text-[17px] leading-snug [overflow-wrap:anywhere] md:text-[16px]">{sitter.line}</span>}
        {sitter.verified && <span className="text-[15px] font-semibold text-primary">Identité vérifiée</span>}
      </span>
    </Link>
  );
}

/** Formes dessinées, sans aucune donnée : rien à lire derrière le flou. */
function BlurredShapes() {
  return (
    <div aria-hidden="true" data-testid="visitor-blur" className={`${GRID} pointer-events-none select-none opacity-75 blur-[7px]`}>
      {[90, 120, 80, 110, 100, 130].map((w, i) => (
        <div key={i} className={`${CARD} ${i > 3 ? "hidden md:flex" : ""}`}>
          <div className="h-16 w-16 shrink-0 rounded-full bg-foreground/20 md:h-24 md:w-24" />
          <div className="flex flex-1 flex-col gap-2.5 pt-1.5">
            <div className="h-4 rounded-full bg-foreground/50" style={{ width: w }} />
            <div className="h-3 rounded-full bg-foreground/25" style={{ width: 240 - w }} />
            <div className="h-3 w-3/4 rounded-full bg-foreground/15" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function VisitorSitterSearch() {
  const hydrated = useHydrated();
  const [params, setParams] = useSearchParams();
  const ville = (params.get("ville") || params.get("city") || "").trim().slice(0, 80);
  const [picked, setPicked] = useState<PlaceSuggestion | null>(null);
  const center = picked && picked.name === ville && picked.lat != null && picked.lng != null ? { lat: picked.lat, lng: picked.lng } : null;

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const seq = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const type = (value: string) => {
    setInput(value);
    clearTimeout(timer.current);
    const mine = ++seq.current;
    if (value.trim().length < 2) { setSuggestions([]); return; }
    timer.current = setTimeout(async () => {
      const found = await suggestPlaces(value.trim());
      if (mine === seq.current) setSuggestions(found);
    }, 300);
  };
  const choose = useCallback((name: string, place: PlaceSuggestion | null) => {
    seq.current += 1;
    clearTimeout(timer.current);
    setPicked(place);
    setSuggestions([]);
    setOpen(false);
    setParams(name.trim() ? { ville: name.trim() } : {}, { replace: true });
  }, [setParams]);
  const locate = () => {
    if (!navigator.geolocation) { toast.error("Géolocalisation non disponible"); return; }
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const rows = await (await fetch(`https://geo.api.gouv.fr/communes?lat=${coords.latitude.toFixed(3)}&lon=${coords.longitude.toFixed(3)}&fields=nom,codesPostaux,centre&limit=1`)).json();
        const [place] = fromGeoApiGouv(rows);
        if (place) choose(place.name, place);
        else toast.error("Position hors de France : saisissez votre ville.");
      } catch { toast.error("Impossible de déterminer votre ville"); }
    }, () => toast.error("Géolocalisation refusée"));
  };

  const { data, isError, refetch } = useQuery({
    queryKey: ["visitor-sitters", ville, center?.lat ?? null, center?.lng ?? null],
    // Un membre passe par cette page le temps d'un rendu : aucune lecture avant de savoir qui regarde.
    enabled: hydrated,
    staleTime: 5 * 60_000,
    retry: 1,
    queryFn: () => readVisitorSitters(ville, center),
  });
  const unknown = data === "unknown";
  const found = data && data !== "unknown" ? data : null;
  const rest = found ? found.total - found.sitters.length : 0;
  const near = ville ? `à proximité ${ofCity(ville)}` : "en France";

  useEffect(() => {
    if (isError) skipMilestones("error");
    else if (unknown || found?.total === 0) skipMilestones("empty");
    else if (found) markMilestone("FIRST_CARD", { sitters_loaded: found.sitters.length, with_point: !!ville });
  }, [found, isError, unknown, ville]);

  const back = encodeURIComponent(`/recherche-gardiens${ville ? `?ville=${encodeURIComponent(ville)}` : ""}`);
  const publish = (className: string) => (
    <Link
      to={ownerPublishHref(true, "recherche_gardiens")}
      onClick={() => { try { void trackEvent("owner_publish_bar_clicked", { source: "recherche_gardiens", metadata: { count: found?.total ?? 0 } }); } catch { /* mesure facultative */ } }}
      className={className}
    >
      Publier ma garde
    </Link>
  );
  const login = <Link to={`/login?redirect=${back}`} className={LINK}>J'ai déjà un compte</Link>;

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pb-10 pt-5 md:pt-11">
      <PageMeta
        title="Trouver un gardien d'animaux près de chez vous · Guardiens"
        description="Des gardiens près de chez vous pour votre maison et vos animaux. Avec un compte gratuit, vous les voyez tous et vous leur écrivez."
        canonical="https://guardiens.fr/recherche-gardiens"
        noindex
      />
      <div className="grid gap-x-10 gap-y-4 md:grid-cols-[1fr_380px] md:items-end">
        <h1 className="font-heading text-[28px] font-semibold leading-tight text-foreground md:text-[40px]">
          {ville ? `Gardiens près ${ofCity(ville)}` : "Gardiens en France"}
        </h1>
        <div className="md:row-span-2">
          <OwnerLocationPicker
            open={open}
            onOpenChange={(next) => { setOpen(next); if (next) { setInput(ville); setSuggestions([]); } }}
            trigger={
              <button type="button" aria-label={ville ? `Changer de ville, ${ville}` : "Choisir une ville"} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-primary bg-card px-4 text-[17px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <MapPin className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate">{ville || "Choisir une ville"}</span>
              </button>
            }
            contentClassName="w-[calc(100vw-40px)] max-w-[380px] space-y-3 p-4"
            communesClassName="max-h-72 overflow-y-auto"
            autoFocus
            cityInput={input}
            onCityInputChange={type}
            onCityKeyDown={(e) => { if (e.key === "Enter") choose(suggestions[0]?.name ?? input, suggestions[0] ?? null); }}
            onGeolocate={locate}
            citySuggestions={suggestions}
            country={null}
            deptSuggestions={[]}
            regionSuggestions={[]}
            onSelectCity={(s) => choose(s.name, s)}
            onSelectDept={() => undefined}
            onSelectRegion={() => undefined}
          />
        </div>
        <p aria-live="polite" className="min-h-6 text-[17px] text-muted-foreground md:text-[18px]">
          {isError ? "Les gardiens n'ont pas pu s'afficher."
            : unknown ? "Nous ne trouvons pas cette ville. Essayez avec une ville voisine."
              : found && found.total === 0 ? "Aucun gardien à proximité pour le moment."
                : found && <><strong className="font-semibold text-foreground">{gardiens(found.total)}</strong>{ville ? " à proximité" : ""}{rest > 0 ? `. En voici ${found.sitters.length}.` : " pour le moment."}</>}
        </p>
      </div>

      {isError && <button type="button" onClick={() => void refetch()} className={`${PILL} mt-6`}>Réessayer</button>}

      {!data && !isError && (
        <div className={`${GRID} mt-1 md:mt-7`} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={CARD}>
              <Skeleton className="h-16 w-16 shrink-0 rounded-full md:h-24 md:w-24" />
              <div className="flex flex-1 flex-col gap-2.5 pt-1.5"><Skeleton className="h-5 w-28" /><Skeleton className="h-4 w-40" /><Skeleton className="h-4 w-full" /></div>
            </div>
          ))}
        </div>
      )}

      {found && found.sitters.length > 0 && (
        <div className={`${GRID} mt-1 md:mt-7`}>
          {found.sitters.map((s, i) => <SitterCard key={s.id} sitter={s} last={i === found.sitters.length - 1} />)}
        </div>
      )}

      {found && rest > 0 && (
        <>
          <div className="relative overflow-hidden border-t border-border pb-4 md:mt-3 md:border-0">
            <div className="absolute inset-x-0 top-0 md:pt-2"><BlurredShapes /></div>
            <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/90 via-40% to-background to-80%" aria-hidden="true" />
            <div className="relative mx-auto flex max-w-[600px] flex-col items-stretch gap-3.5 pt-[92px] text-center md:items-center">
              <h2 className="text-balance font-heading text-[26px] font-semibold leading-tight text-foreground md:text-[32px]">
                Encore {gardiens(rest)} {near}
              </h2>
              <p className="text-balance text-[17px] leading-normal text-foreground">Avec un compte, vous les voyez tous et vous leur écrivez.</p>
              <Link to={`/inscription?role=owner&redirect=${back}`} className={PILL}>Créer mon compte gratuitement</Link>
              {login}
            </div>
          </div>
          <div className="flex flex-col items-center border-t border-border pt-5 text-center text-[17px] leading-snug text-foreground md:flex-row md:justify-center md:gap-5">
            <span>Vous partez ? Votre annonce part par email aux gardiens proches de chez vous.</span>
            {publish(LINK)}
          </div>
        </>
      )}

      {(unknown || (found && rest === 0)) && (
        <div className="mx-auto flex max-w-[600px] flex-col items-stretch gap-3.5 border-t border-border pt-7 text-center md:mt-7 md:items-center">
          <h2 className="text-balance font-heading text-[26px] font-semibold leading-tight text-foreground md:text-[32px]">D'autres gardiens se déplacent</h2>
          <p className="text-balance text-[17px] leading-normal text-foreground">Publiez vos dates, votre annonce est visible partout en France.</p>
          {publish(PILL)}
          {login}
        </div>
      )}
    </div>
  );
}
