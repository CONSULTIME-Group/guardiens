/** Lot OUT5 : la page dit si le site répond vite, depuis quand, et sur quelles pages. Mesures réelles au téléphone. */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import WebVitalsCard from "@/components/admin/diagnostics/WebVitalsCard";
import { Headline, Panel } from "@/components/admin/Panel";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { DecisionLine, PILL } from "@/components/admin/contents/GuideRequests";
import { Button } from "@/components/ui/button";
import { useAdminRead } from "@/hooks/useAdminRead";
import { normalizeSpeed, pageName, seconds, SPEED_LABELS, SPEED_LIMITS, speedHeadline, type Speed } from "@/lib/admin/technique";
import { getBuildTime, getCurrentBundleHash } from "@/lib/buildInfo";

const Chart = ({ days }: { days: Speed["days"] }) => {
  const top = Math.max(1200, ...days.map((d) => d.ms)) * 1.08;
  return (
    <figure className="mb-3 mt-5">
      <div className="relative flex h-44 items-end gap-1.5 sm:gap-3" role="img" aria-label={`Attente du serveur par jour : ${days.map((d) => `le ${Number(d.day.slice(8))}, ${seconds(d.ms)}`).join(" ; ")}`}>
        <div className="absolute inset-x-0 border-t border-dashed border-muted-foreground" style={{ bottom: `${(SPEED_LIMITS.TTFB / top) * 100}%` }} />
        {days.map((d) => (
          <div key={d.day} className="relative flex h-full flex-1 flex-col justify-end">
            <span className="hidden text-center text-[13px] font-semibold tabular-nums text-foreground sm:block">{seconds(d.ms).replace(" s", "")}</span>
            <div className={`rounded-t ${d.ms > SPEED_LIMITS.TTFB ? "bg-warning" : "bg-primary/45"}`} style={{ height: `${(d.ms / top) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5 text-[13px] tabular-nums text-muted-foreground sm:gap-3" aria-hidden="true">
        {days.map((d, i) => <span key={d.day} className={`flex-1 text-center ${i % 3 ? "max-sm:invisible" : ""}`}>{Number(d.day.slice(8))}</span>)}
      </div>
      <figcaption className="mt-2 text-[15px] text-muted-foreground">En secondes, par jour. Le trait marque {seconds(SPEED_LIMITS.TTFB)}, la limite conseillée par Google.</figcaption>
    </figure>
  );
};

const Version = () => {
  // La page d'accueil est redemandée à neuf : son fichier d'entrée dit la version en ligne.
  const { data: upToDate } = useQuery({
    queryKey: ["admin-live-version"],
    staleTime: 60_000,
    queryFn: async () => {
      const html = await (await fetch("/", { cache: "no-cache" })).text();
      const live = html.match(/\/assets\/index-([A-Za-z0-9_-]+)\.js/)?.[1];
      const mine = getCurrentBundleHash();
      return live && mine ? live === mine : null;
    },
  });
  const at = getBuildTime();
  return (
    <Panel title="Version en ligne">
      <ul><DecisionLine
        title={at ? `Préparée le ${at.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" })} à ${at.toLocaleTimeString("fr-FR", { hour: "numeric", minute: "2-digit", timeZone: "Europe/Paris" }).replace(":", " h ")}` : "Version de travail"}
        text={upToDate === true ? "Votre navigateur affiche bien la dernière version." : upToDate === false ? "Une version plus récente est en ligne. Rechargez la page pour l'avoir." : "La version que votre navigateur affiche."}>
        <Button variant="outline" className={PILL} onClick={() => window.location.reload()}>Recharger</Button>
      </DecisionLine></ul>
    </Panel>
  );
};

const AdminDiagnostics = () => {
  const { data, isError, refetch } = useAdminRead("admin_speed_overview", "Vitesse", normalizeSpeed);
  const [detail, setDetail] = useState(false);
  const head = data && speedHeadline(data);
  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title="Vitesse" />
      <Headline {...head} wait={isError ? "" : "Lecture des mesures…"} />
      <div className="grid gap-5">
        {isError && !data && <ErrorState detail="Vitesse" onRetry={() => void refetch()} />}
        {!data && !isError && <LoadingState />}
        {data && data.days.length > 0 && <Panel title="Attente du serveur" intro="Trois visites sur quatre font mieux que ce chiffre."><Chart days={data.days} /></Panel>}
        {data && (
          <Panel title="Ce que ressentent les visiteurs au téléphone">
            <table className="mb-2 mt-2 w-full text-base">
              <thead className="text-[13px] text-muted-foreground"><tr><th scope="col" className="sr-only">Mesure</th><th scope="col" className="pb-2 text-right font-medium">Semaine d'avant</th><th scope="col" className="pb-2 pl-3 text-right font-medium">7 derniers jours</th><th scope="col" className="pb-2 pl-3 text-right font-medium">Conseillé</th></tr></thead>
              <tbody>
                {(["TTFB", "LCP", "INP"] as const).map((k) => (
                  <tr key={k} className="border-t border-border tabular-nums">
                    <th scope="row" className="py-3 pr-2 text-left text-[17px] font-semibold text-foreground">{SPEED_LABELS[k]}</th>
                    <td className="text-right">{seconds(data.metrics[k].before)}</td><td className="text-right font-semibold">{seconds(data.metrics[k].now)}</td><td className="text-right text-muted-foreground">{seconds(SPEED_LIMITS[k])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        )}
        {data && data.pages.length > 0 && (
          <Panel title="Les pages les plus vues" intro="Attente du serveur au téléphone, sur 7 jours.">
            <ul className="mt-1 divide-y divide-border">
              {data.pages.map((p) => (
                <li key={p.path} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0"><p className="text-[17px] font-semibold text-foreground [overflow-wrap:anywhere]">{pageName(p.path)}</p>{p.before !== null && <p className="text-[15px] text-muted-foreground">{seconds(p.before)} la semaine d'avant</p>}</div>
                  <span className="shrink-0 text-xl font-semibold tabular-nums text-foreground">{seconds(p.now)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        )}
        <Version />
        {detail ? <WebVitalsCard /> : <div><Button variant="outline" className={PILL} onClick={() => setDetail(true)}>Toutes les mesures, page par page</Button></div>}
      </div>
    </div>
  );
};

export default AdminDiagnostics;
