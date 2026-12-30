/** Lot PER2 : briques de la rubrique Sorties (maquettes, page 14), au téléphone comme à l'ordinateur. */
import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { outingDateLabel, outingPath } from "@/lib/outings";
import { askToJoin, fetchTowns } from "@/lib/perronsData";
import { capital, count, familyOf, monthLabel, refusalText, signupFor, townPath, type FamilyKey, type Perron, type PerronOuting } from "@/lib/perrons";

export const FAMILY_ART: Readonly<Record<FamilyKey, string>> = {
  marcher: new URL("../../assets/sorties/marcher-240.webp", import.meta.url).href,
  glisser: new URL("../../assets/sorties/glisser-240.webp", import.meta.url).href,
  cuisiner: new URL("../../assets/sorties/cuisiner-240.webp", import.meta.url).href,
  jouer: new URL("../../assets/sorties/jouer-240.webp", import.meta.url).href,
  jardiner: new URL("../../assets/sorties/jardiner-240.webp", import.meta.url).href,
  fabriquer: new URL("../../assets/sorties/fabriquer-240.webp", import.meta.url).href,
  lire: new URL("../../assets/sorties/lire-240.webp", import.meta.url).href,
  souffler: new URL("../../assets/sorties/souffler-240.webp", import.meta.url).href,
  autre: new URL("../../assets/sorties/autre-240.webp", import.meta.url).href,
};
const WASH = new URL("../../assets/sorties/lavis-240.webp", import.meta.url).href;

export const LINK = "inline-flex min-h-11 items-center text-base font-medium text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const H2 = "font-heading text-2xl font-semibold leading-tight text-foreground [text-wrap:balance] sm:text-[28px]";

/** Une aquarelle posée sur son lavis. */
export const Scene = ({ family, size = 92, eager = false }: { family: FamilyKey; size?: number; eager?: boolean }) => (
  <span aria-hidden="true" className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
    <img src={WASH} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} className="absolute inset-0 h-full w-full" />
    <img src={FAMILY_ART[family]} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} className="relative object-contain" style={{ width: size * 0.82, height: size * 0.82 }} />
  </span>
);

const Row = ({ family, title, when, places, children }: { family: FamilyKey; title: ReactNode; when: string; places: string; children: ReactNode }) => (
  <li className="flex items-start gap-4" data-testid="perron-row">
    <Scene family={family} />
    <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
      <h3 className="font-heading text-[21px] font-semibold leading-tight text-foreground [text-wrap:balance]">{title}</h3>
      <p className="text-[17px] leading-snug text-foreground">{when}</p>
      <p className="text-base text-muted-foreground">{places}</p>
      <div className="mt-2 w-full">{children}</div>
    </div>
  </li>
);

const leftLabel = (n: number) => (n === 0 ? "Complet" : count(n, "place à prendre", "places à prendre"));

/** Un perron ouvert : un mot suffit pour demander à entrer. `back` : la page où revenir après l'inscription. */
export function PerronRow({ perron: p, back }: { perron: Perron; back: string }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<{ ok: boolean; text: string } | null>(p.asked ? { ok: true, text: "Votre mot est envoyé. Un oui suffit." } : null);
  const dated = p.status === "dated" && !!p.starts_at && !!p.outing_slug;
  const when = dated ? `${outingDateLabel(p.starts_at!)}${p.meeting ? `, ${p.meeting}` : ""}` : `En ${monthLabel(p.month)}, le jour se choisit`;
  const places = `${count(p.people, "personne", "personnes")}, ${leftLabel(p.places_left).toLowerCase()}`;

  const start = () => {
    trackEvent("perron_join_opened", { metadata: { perron: p.id, member: isAuthenticated } });
    if (!isAuthenticated) { navigate(signupFor(back)); return; }
    setOpen(true);
  };
  const send = async () => {
    if (busy) return;
    setBusy(true);
    const r = await askToJoin(p.id, message);
    setBusy(false);
    if (r.ok) { trackEvent("perron_requested", { metadata: { perron: p.id } }); setOpen(false); }
    setAnswer({ ok: r.ok, text: r.ok ? "Votre mot est envoyé. Un oui suffit." : refusalText(r.reason) });
  };

  return (
    <Row family={familyOf(p.activity).key} title={p.title.replace(/ en \S+ \d{4}$/, "")} when={when} places={places}>
      {p.mine ? <p className="text-base font-semibold text-primary">Vous y êtes.</p>
        : dated ? <Button asChild variant="outline" size="lg"><Link to={outingPath(p.outing_slug!)}>{p.places_left > 0 ? "Je veux venir" : "Voir la sortie"}</Link></Button>
        : answer?.ok ? <p role="status" className="text-base font-semibold text-primary">{answer.text}</p>
        : p.places_left === 0 ? null
        : open ? (
          <form className="flex max-w-md flex-col items-start gap-3" onSubmit={(e) => { e.preventDefault(); void send(); }}>
            <label className="w-full text-base font-medium">Un mot pour dire bonjour
              <Textarea autoFocus value={message} maxLength={300} rows={3} onChange={(e) => setMessage(e.target.value)} className="mt-1.5 text-base" />
            </label>
            <Button type="submit" size="lg" disabled={busy} aria-busy={busy || undefined}>Envoyer</Button>
          </form>
        ) : <Button type="button" variant="outline" size="lg" onClick={start} aria-label={`Ça me dit : ${p.title}`}>Ça me dit</Button>}
      {answer && !answer.ok && <p role="alert" className="mt-2 text-base text-destructive">{answer.text}</p>}
    </Row>
  );
}

export const OutingRow = ({ outing: o }: { outing: PerronOuting }) => (
  <Row family={familyOf(o.activity).key} title={o.title} when={`${outingDateLabel(o.starts_at)}${o.city ? `, ${o.city}` : ""}`} places={leftLabel(o.places_left)}>
    <Button asChild variant="outline" size="lg"><Link to={outingPath(o.slug)}>{o.places_left > 0 ? "Je veux venir" : "Voir la sortie"}</Link></Button>
  </Row>
);

/** « Changer de ville » : la liste se charge au premier geste. */
export function TownPicker({ label = "Changer de ville" }: { label?: string }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { data, isPending } = useQuery({ queryKey: ["sorties-villes"], queryFn: fetchTowns, enabled: open, staleTime: 60 * 60 * 1000 });
  if (!open) return <button type="button" className={LINK} onClick={() => setOpen(true)}>{label}</button>;
  return (
    <label className="inline-flex items-center gap-2 text-base">
      <span className="sr-only">Ville</span>
      <select autoFocus defaultValue="" disabled={isPending} onChange={(e) => e.target.value && navigate(townPath(e.target.value))}
        className="h-12 max-w-[270px] rounded-xl border border-input bg-card px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <option value="">{isPending ? "Chargement…" : "Choisissez une ville"}</option>
        {(data ?? []).map((t) => <option key={t.slug} value={t.slug}>{t.city}</option>)}
      </select>
    </label>
  );
}

export const monthTitle = (month: string): string => capital(monthLabel(month));
