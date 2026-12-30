/**
 * Lot PER2 : « Ça me dit ». Une activité, un mois, un geste. Sans compte, le choix voyage dans l'adresse de
 * retour (?envie=) et se confirme après l'inscription : rien ne part tout seul.
 */
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { sayOtherDay, sayYes } from "@/lib/perronsData";
import { outingDateLabel, outingPath } from "@/lib/outings";
import { FAMILY_ART, LINK } from "@/components/perrons/PerronUI";
import {
  PERRON_FAMILIES, WISH_PARAM, activityLabel, activityVerb, capital, count, familyOf, monthName, monthsAhead, nearTown, refusalText, signupFor, wishParam,
  type FamilyKey, type NamedActivity, type PerronResult,
} from "@/lib/perrons";

const CHOICE = "min-h-11 rounded-full border border-input px-4 text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-checked:border-transparent aria-checked:bg-primary/15 aria-checked:font-semibold aria-checked:text-primary bg-card text-foreground";

const DONE: Readonly<Record<string, { title: string; text: string }>> = {
  waiting: { title: "C'est noté.", text: "Dès qu'une deuxième personne a la même envie, le groupe se forme et une notification vous attend dans Guardiens." },
  opened: { title: "Vous êtes deux !", text: "Le groupe est formé. Il reste à choisir un jour." },
  already: { title: "Vous y êtes déjà.", text: "Une notification vous préviendra dès que quelqu'un vous rejoint." },
  joined: { title: "Vous êtes dans le groupe.", text: "D'autres ont la même envie. Dites quels jours vous vont." },
};

interface Props {
  today: string;
  /** Page d'une ville ou d'une activité : adresse de retour et activité déjà choisie. */
  path: string;
  activity?: NamedActivity | null;
  initial?: { activity: NamedActivity; month: string } | null;
  me: { city: string | null; near: boolean } | null;
}

export function WishPanel({ today, path, activity: fixed = null, initial = null, me }: Props) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [family, setFamily] = useState<FamilyKey | null>(initial ? familyOf(initial.activity).key : null);
  const [activity, setActivity] = useState<NamedActivity | null>(fixed ?? initial?.activity ?? null);
  const months = monthsAhead(today);
  const [month, setMonth] = useState<string>(initial && months.includes(initial.month) ? initial.month : months[0]);
  const [note, setNote] = useState("");
  const [place, setPlace] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PerronResult | null>(null);
  const status = useRef<HTMLDivElement>(null);
  const fam = PERRON_FAMILIES.find((f) => f.key === family) ?? null;
  const free = family === "autre";
  const ready = !!activity || (free && note.trim().length >= 2);

  useEffect(() => { if (result) status.current?.focus(); }, [result]);

  const pickFamily = (key: FamilyKey) => {
    const next = PERRON_FAMILIES.find((f) => f.key === key)!;
    setFamily(key);
    setResult(null);
    setActivity(next.activities.length === 1 ? next.activities[0] : null);
  };

  const confirm = async (otherDay = false) => {
    if (busy || !ready) return;
    trackEvent("perron_wish", { metadata: { activity: activity ?? "autre", month: month.slice(0, 7), member: isAuthenticated } });
    if (!isAuthenticated) {
      navigate(signupFor(activity ? `${path}?${WISH_PARAM}=${wishParam(activity, month)}` : path));
      return;
    }
    setBusy(true);
    const r = await (otherDay ? sayOtherDay : sayYes)(free
      ? { category: "autre", activity: "autre", month, note, destination: place }
      : { category: familyOf(activity).category, activity: activity!, month });
    setBusy(false);
    setResult(r);
    if (r.ok) void client.invalidateQueries({ queryKey: ["perrons-page"] });
  };

  if (result?.ok && result.state === "dated" && result.outing_slug && result.starts_at) {
    return (
      <div ref={status} tabIndex={-1} role="status" className="flex flex-col items-start gap-3 focus:outline-none" data-testid="wish-dated">
        <p className="font-heading text-2xl font-semibold text-primary">Une sortie est déjà prévue.</p>
        <p className="max-w-xl text-[17px] leading-relaxed">{outingDateLabel(result.starts_at)}, {result.meeting}. {count(result.left ?? 0, "place à prendre", "places à prendre")}.</p>
        <Button asChild size="lg"><Link to={outingPath(result.outing_slug)}>Je viens</Link></Button>
        <button type="button" className={LINK} disabled={busy} onClick={() => void confirm(true)}>Je préfère un autre jour</button>
      </div>
    );
  }
  if (result?.ok) {
    const done = DONE[result.state ?? "waiting"] ?? DONE.waiting;
    return (
      <div ref={status} tabIndex={-1} role="status" className="flex flex-col items-start gap-2 focus:outline-none" data-testid="wish-done">
        <p className="font-heading text-2xl font-semibold text-primary">{done.title}</p>
        <p className="max-w-xl text-[17px] leading-relaxed">{done.text}</p>
        {result.slug && <Link to={`/perron/${result.slug}`} className={LINK}>{result.state === "waiting" ? "Voir mon envie" : "Entrer dans le groupe"}</Link>}
        <button type="button" className={LINK} onClick={() => { setResult(null); if (!fixed) { setFamily(null); setActivity(null); } }}>Dire oui à autre chose</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6" data-testid="wish-panel">
      {!fixed && (
        <div role="radiogroup" aria-label="Ce qui vous ferait plaisir" className="grid grid-cols-3 gap-x-2 gap-y-4 md:grid-cols-9">
          {PERRON_FAMILIES.map((f) => (
            <button key={f.key} type="button" role="radio" aria-checked={family === f.key} onClick={() => pickFamily(f.key)}
              className="group flex min-w-0 flex-col items-center gap-1 rounded-2xl px-1 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-primary/10">
              <img src={FAMILY_ART[f.key]} alt="" width={92} height={76} loading="lazy" className="h-[76px] w-[92px] object-contain" />
              <span className="font-heading text-base italic group-aria-checked:font-semibold group-aria-checked:not-italic group-aria-checked:text-primary">{f.label}</span>
            </button>
          ))}
        </div>
      )}

      {!fixed && fam && fam.activities.length > 1 && (
        <div role="radiogroup" aria-label="Plus précisément" className="flex flex-wrap gap-2">
          {fam.activities.map((a) => <button key={a} type="button" role="radio" aria-checked={activity === a} className={CHOICE} onClick={() => setActivity(a)}>{activityLabel(a)}</button>)}
        </div>
      )}
      {free && (
        <div className="grid max-w-xl gap-4 sm:grid-cols-2">
          <label className="text-base font-medium">Votre idée<Input value={note} maxLength={40} onChange={(e) => setNote(e.target.value)} placeholder="Une journée de ski" className="mt-1.5 h-12 text-base" /></label>
          <label className="text-base font-medium">Où, si c'est loin de chez vous<Input value={place} maxLength={80} onChange={(e) => setPlace(e.target.value)} placeholder="Val Thorens" className="mt-1.5 h-12 text-base" /></label>
        </div>
      )}

      {(fixed || fam) && (
        <>
          <div role="radiogroup" aria-label="Le mois" className="flex flex-wrap gap-2">
            {months.map((m) => <button key={m} type="button" role="radio" aria-checked={month === m} className={CHOICE} onClick={() => setMonth(m)}>{capital(monthName(m))}</button>)}
          </div>
          <div className="flex flex-col items-start gap-2">
            <Button type="button" size="lg" onClick={() => void confirm()} disabled={!ready || busy} aria-busy={busy || undefined}>Ça me dit</Button>
            {activity && <p className="text-base text-muted-foreground">{activityVerb(activity)} en {monthName(month)}{me?.city ? `, ${nearTown(me.city)}` : ""}. Votre envie reste privée jusqu'à ce qu'une deuxième personne la partage.</p>}
          </div>
        </>
      )}
      {result && !result.ok && (
        <p role="alert" className="text-base text-destructive">{refusalText(result.reason)} {result.reason === "no_place" && <Link to="/profile" className={LINK}>Ouvrir mon profil</Link>}</p>
      )}
      <p className="text-base">Le jour est déjà fixé ? <Link to={isAuthenticated ? "/sorties/proposer" : signupFor("/sorties/proposer")} className={LINK}>Proposer une sortie</Link></p>
    </div>
  );
}

export default WishPanel;
