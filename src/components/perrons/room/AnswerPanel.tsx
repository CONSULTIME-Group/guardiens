/** Lot PER3 : mes jours sur le mois entier, puis le vote pour un capitaine. Tout part en un envoi. */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LINK } from "@/components/perrons/PerronUI";
import { capital, monthName } from "@/lib/perrons";
import { chooseDays, voteCaptain } from "@/lib/perronRoomData";
import { dayLabel, meIn, monthDays, myDays, nameOf, needsVote, roomRefusal, type Room } from "@/lib/perronRoom";
import { sitterProfileHref } from "@/lib/sitterProfileV2";
import { Link } from "@/lib/router-compat";
import chosen from "@/assets/perrons/jour-choisi.webp";
import { NOTE, Portrait, TEXT, TITLE } from "./RoomParts";

const WEEK = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];

export function MonthPicker({ room, value, onChange }: { room: Room; value: string[]; onChange: (days: string[]) => void }) {
  const { lead, days } = monthDays(room, meIn(room)?.id);
  const toggle = (day: string) => onChange(value.includes(day) ? value.filter((d) => d !== day) : [...value, day]);
  return (
    <div>
      <p className="font-heading text-[21px] italic text-[#8A5D3B]">{capital(monthName(room.month))}</p>
      <div role="group" aria-label={`Jours de ${monthName(room.month)}`} className="-mx-2 mt-1 grid max-w-[460px] grid-cols-7 gap-y-0.5">
        {WEEK.map((w) => <span key={w} aria-hidden="true" className="text-center text-[15px] text-muted-foreground">{w}</span>)}
        {days.map((d, i) => {
          const on = value.includes(d.day);
          return (
            <button key={d.day} type="button" disabled={d.past} aria-pressed={on} onClick={() => toggle(d.day)} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
              aria-label={`${dayLabel(d.day)}${d.others > 0 ? `, convient à ${d.others} autre${d.others > 1 ? "s" : ""}` : ""}`}
              className={cn("relative h-[60px] min-w-0 rounded-xl font-heading text-[23px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:text-muted-foreground/60", on ? "font-bold text-primary" : "font-medium text-foreground")}>
              {on && <img src={chosen} alt="" aria-hidden="true" className="absolute inset-0 m-auto h-[50px] w-[58px] max-w-full" />}
              <span className="relative -mt-2 block leading-none">{d.n}</span>
              {d.others > 0 && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-[7px] flex items-center justify-center gap-[3px]">
                  {d.others <= 4 ? Array.from({ length: d.others }, (_, k) => <span key={k} className="h-[7px] w-[7px] rounded-full bg-[#8A5D3B]" />)
                    : <span className="font-body text-[13px] font-semibold leading-none text-[#8A5D3B]">{d.others}</span>}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AnswerPanel({ room, onDone, onRefused }: { room: Room; onDone: () => void; onRefused: () => void }) {
  const [days, setDays] = useState<string[]>(() => myDays(room));
  const [step, setStep] = useState<"days" | "vote">("days");
  const [choice, setChoice] = useState<string | null | undefined>(room.my_captain_vote?.choice);
  const [meOk, setMeOk] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const vote = needsVote(room);
  const others = room.people.filter((p) => !p.me);

  const send = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    let r = await chooseDays(room.id, days);
    if (r.ok && vote) r = await voteCaptain(room.id, choice ?? null, meOk);
    setBusy(false);
    // Le vote s'est clos entre-temps : les jours, eux, sont bien partis.
    if (r.ok || r.reason === "done") { onDone(); return; }
    setError(roomRefusal(r.reason));
    onRefused();
  };

  if (step === "vote" && vote) {
    return (
      <div className="flex flex-col items-start gap-5" data-testid="room-vote">
        <h2 className={TITLE}>Et votre capitaine ?</h2>
        <p className={TEXT}>La personne élue fixe l'heure et le lieu, et veille à l'ambiance. Grand rôle, grandes responsabilités.</p>
        <div role="radiogroup" aria-label="Votre capitaine" className="grid grid-cols-[repeat(3,minmax(96px,1fr))] gap-x-1 gap-y-5">
          {others.map((p) => (
            <div key={p.id} className="flex min-w-0 flex-col items-center gap-1">
              <button type="button" role="radio" aria-checked={choice === p.id} onClick={() => setChoice(p.id)} className="flex flex-col items-center gap-2 rounded-2xl p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Portrait person={p} size={74} captain={choice === p.id} />
                <span className={cn("font-heading text-lg", choice === p.id ? "font-bold text-primary" : "font-medium text-foreground")}>{nameOf(p)}</span>
              </button>
              <Link to={sitterProfileHref(p.id, "sortie")} className={LINK} aria-label={`Voir le profil de ${nameOf(p)}`}>Son profil</Link>
            </div>
          ))}
          <button type="button" role="radio" aria-checked={choice === null} onClick={() => setChoice(null)} className={cn(LINK, "col-span-3 justify-self-start", choice === null && "font-bold no-underline")}>Peu importe</button>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
          <input type="checkbox" checked={!meOk} onChange={(e) => setMeOk(!e.target.checked)} className="h-5 w-5 accent-primary" />
          Pour moi, plutôt une autre fois
        </label>
        <Button type="button" size="lg" className="px-10 text-lg" disabled={choice === undefined || busy} aria-busy={busy || undefined} onClick={() => void send()}>Envoyer</Button>
        <button type="button" className={LINK} onClick={() => setStep("days")}>Revoir mes jours</button>
        {error && <p role="alert" className="text-base text-destructive">{error}</p>}
        <p className={NOTE}>Votre vote reste secret. Le jour, lui, va au plus grand nombre.</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-5" data-testid="room-days">
      <h2 className={TITLE}>Quels jours vous vont ?</h2>
      <p className={TEXT}>Touchez tous ceux où vous êtes libre.</p>
      <div className="w-full"><MonthPicker room={room} value={days} onChange={setDays} /></div>
      {room.days.some((d) => d.ok.some((id) => id !== meIn(room)?.id)) && <p className="flex items-center gap-2 text-base text-muted-foreground"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#8A5D3B]" />Une personne du groupe est libre</p>}
      <Button type="button" size="lg" className="px-10 text-lg" disabled={days.length === 0 || busy} aria-busy={busy || undefined} onClick={() => (vote ? setStep("vote") : void send())}>{vote ? "Continuer" : "Envoyer mes jours"}</Button>
      {error && <p role="alert" className="text-base text-destructive">{error}</p>}
    </div>
  );
}
