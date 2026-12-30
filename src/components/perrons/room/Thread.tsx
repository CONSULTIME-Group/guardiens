/** Lot PER3 : la conversation du groupe. Textes et liens ; chaque message d'une autre personne se signale. */
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { LINK } from "@/components/perrons/PerronUI";
import { fetchThread, say } from "@/lib/perronRoomData";
import { ROOM_REFRESH_MS, eventLine, isOutside, linkParts, meIn, nameOf, roomRefusal, type Room, type RoomMessage } from "@/lib/perronRoom";
import { NOTE, Portrait } from "./RoomParts";

const SHOWN = 12;
const when = (iso: string) => new Date(iso).toLocaleString("fr-FR", { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

function Body({ text }: { text: string }) {
  const parts = useMemo(() => linkParts(text), [text]);
  const outside = parts.some((p) => p.href && isOutside(p.href));
  return (
    <>
      <p className="whitespace-pre-wrap text-[17px] leading-relaxed [overflow-wrap:anywhere]">
        {parts.map((p, i) => (p.href ? <a key={i} href={p.href} target="_blank" rel="noopener noreferrer nofollow ugc" className="font-medium text-primary underline underline-offset-4">{p.text}</a> : <span key={i}>{p.text}</span>))}
      </p>
      {outside && <p className={NOTE}>Ce lien mène vers un autre site.</p>}
    </>
  );
}

export default function Thread({ room, onReport }: { room: Room; onReport: (m: RoomMessage) => void }) {
  const client = useQueryClient();
  const key = ["perron-thread", room.id];
  const me = meIn(room)?.id;
  const { data, isPending, isError, refetch } = useQuery({ queryKey: key, queryFn: () => fetchThread(room.id), refetchInterval: room.status === "closed" ? false : ROOM_REFRESH_MS });
  const [older, setOlder] = useState<{ messages: RoomMessage[]; more: boolean } | null>(null);
  const [all, setAll] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messages = useMemo(() => {
    const seen = new Map<string, RoomMessage>();
    for (const m of [...(older?.messages ?? []), ...(data?.messages ?? [])]) seen.set(m.id, m);
    return [...seen.values()].sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  }, [older, data]);
  const visible = all ? messages : messages.slice(-SHOWN);
  const more = all ? (older ? older.more : data?.more === true) : messages.length > SHOWN || data?.more === true;

  const showOlder = async () => {
    if (!all) { setAll(true); return; }
    if (!messages[0]) return;
    try {
      const page = await fetchThread(room.id, messages[0].at);
      setOlder((o) => ({ messages: [...page.messages, ...(o?.messages ?? [])], more: page.more }));
    } catch { setError("Les messages d'avant n'ont pas pu s'afficher."); }
  };
  const send = async () => {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setError(null);
    const r = await say(room.id, body);
    setBusy(false);
    if (!r.ok) { setError(roomRefusal(r.reason)); return; }
    setText("");
    await client.invalidateQueries({ queryKey: key });
  };

  return (
    <section aria-label="La conversation" className="flex flex-col gap-5" data-testid="room-thread">
      {isPending && <p className="text-base text-muted-foreground">La conversation arrive…</p>}
      {isError && <p role="alert" className="text-base">La conversation n'a pas pu s'afficher. <button type="button" className={LINK} onClick={() => void refetch()}>Réessayer</button></p>}
      {more && <button type="button" className={cn(LINK, "self-center")} onClick={() => void showOlder()}>Voir les messages d'avant</button>}
      <ol className="flex list-none flex-col gap-4 p-0" aria-live="polite">
        {visible.map((m) => {
          if (m.kind !== "text") return <li key={m.id} className="text-center font-heading text-[17px] italic text-[#8A5D3B]">{eventLine(m, me)}</li>;
          if (m.hidden && m.user_id === me) return <li key={m.id} className={cn(NOTE, "text-center")}>Deux membres ont signalé votre message : il est masqué, l'équipe le relit. Pour un réexamen, écrivez à contact@guardiens.fr.</li>;
          if (m.hidden) return <li key={m.id} className={cn(NOTE, "text-center")}>Un message est en cours de relecture par l'équipe.</li>;
          if (m.user_id === me) return <li key={m.id} className="max-w-[82%] self-end rounded-[20px] rounded-br-md bg-primary/10 px-4 py-2.5"><Body text={m.body} /><span className="sr-only">Vous, {when(m.at)}</span></li>;
          return (
            <li key={m.id} className="flex items-start gap-2.5">
              <Portrait person={m} size={44} captain={m.user_id === room.captain} />
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline gap-2"><span className="font-heading text-[17px] font-semibold">{nameOf(m)}</span><span className="text-sm text-muted-foreground">{when(m.at)}</span></p>
                <Body text={m.body} />
              </div>
              <button type="button" onClick={() => onReport(m)} aria-label={`Signaler le message de ${nameOf(m)}`} className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><MoreHorizontal className="h-5 w-5" aria-hidden="true" /></button>
            </li>
          );
        })}
      </ol>
      {room.status === "closed" ? <p className={NOTE}>Cette conversation reste lisible un mois, puis elle s'efface.</p> : (
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); void send(); }}>
          <Textarea aria-label="Votre message" placeholder="Votre message" rows={1} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void send(); } }}
            className="max-h-40 min-h-[52px] flex-1 resize-none rounded-[26px] bg-card px-5 py-3.5 text-[17px] [field-sizing:content]" />
          <button type="submit" disabled={!text.trim() || busy} className={cn(LINK, "h-[52px] px-2 text-[17px] disabled:opacity-50")}>{busy ? "Envoi…" : "Envoyer"}</button>
        </form>
      )}
      {error && <p role="alert" className="text-base text-destructive">{error}</p>}
    </section>
  );
}
