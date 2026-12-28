/** Lot IDN1 : une pièce à relire. À gauche les photos, à droite ce que l'outil a lu et la décision. */
import { Check, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { storageImageUrl } from "@/lib/storageImage";
import type { CaseReading } from "@/lib/admin/identityCase";

const PANEL = "rounded-2xl border border-border bg-card p-4 sm:p-6";
const H2 = "font-heading text-xl font-semibold text-foreground sm:text-[22px]";
const BOX = "w-full rounded-xl border border-border bg-muted";
const isPdf = (path: string | null) => /\.pdf$/i.test(path ?? "");

const Photo = ({ url, path, label, tall, loading, opened, onOpen }: {
  url: string | null; path: string | null; label: string; tall?: boolean; loading: boolean; opened: boolean; onOpen: () => void;
}) => {
  const box = `${BOX} ${tall ? "h-56 sm:h-64" : "h-36 sm:h-40"}`;
  if (url && isPdf(path)) return <a href={url} target="_blank" rel="noopener noreferrer" className={`${box} flex items-center justify-center text-base font-semibold text-primary underline underline-offset-4`}>{`${label}, ouvrir le PDF`}</a>;
  if (url) return <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label}, voir en grand`}><img src={url} alt={label} className={`${box} object-contain`} /></a>;
  if (!path) return <div className={`${box} flex items-center justify-center px-3 text-center text-[15px] text-muted-foreground`}>{label}{" : "}aucun envoi</div>;
  if (opened && !loading) return <div role="alert" className={`${box} flex items-center justify-center px-3 text-center text-[15px] text-destructive`}>{label}{" : "}fichier introuvable</div>;
  return (
    <button type="button" onClick={onOpen} disabled={loading} className={`${box} text-base font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}>
      {loading ? "Ouverture…" : `Voir : ${label.toLowerCase()}`}
    </button>
  );
};

export interface IdentityCaseProps {
  title: string;
  subtitle: string;
  avatarUrl: string | null;
  docPath: string | null;
  selfiePath: string | null;
  asset?: { docUrl: string | null; selfieUrl: string | null; loading: boolean };
  reading: CaseReading;
  firstName: string;
  busy: boolean;
  history: { ts: string; text: string }[];
  onOpen: () => void;
  onApprove: () => void;
  onWrite: () => void;
  onReject: () => void;
  onRemind: () => void;
}

export const IdentityCaseCard = (p: IdentityCaseProps) => {
  const opened = !!p.asset && !p.asset.loading;
  const loading = !!p.asset?.loading;
  const r = p.reading;
  return (
    <article className="grid items-start gap-5 lg:grid-cols-2" aria-label={p.title}>
      <div className={PANEL}>
        <h3 className={H2}>{p.title}</h3>
        <p className="mt-1 text-[15px] text-muted-foreground">{p.subtitle}</p>
        <div className="mt-4 space-y-3.5">
          <Photo label="Photo de la pièce" tall url={p.asset?.docUrl ?? null} path={p.docPath} loading={loading} opened={opened} onOpen={p.onOpen} />
          <div className="grid grid-cols-2 gap-3.5">
            <Photo label="Selfie" url={p.asset?.selfieUrl ?? null} path={p.selfiePath} loading={loading} opened={opened} onOpen={p.onOpen} />
            {p.avatarUrl
              ? <img src={storageImageUrl(p.avatarUrl, { width: 384, height: 384, resize: "contain" })} alt="Photo de profil" className={`${BOX} h-36 object-contain sm:h-40`} />
              : <div className={`${BOX} flex h-36 items-center justify-center px-3 text-center text-[15px] text-muted-foreground sm:h-40`}>Photo de profil : aucune</div>}
          </div>
        </div>
      </div>

      <div className={PANEL}>
        {p.docPath ? (
          <>
            <h3 className={H2}>{r.title}</h3>
            <p className="mt-1.5 text-base leading-relaxed text-foreground">{r.detail}</p>
            <table className="mt-4 w-full table-fixed text-left text-base">
              <thead>
                <tr className="border-b border-border text-[15px] text-muted-foreground">
                  <th scope="col" className="w-[26%] py-2 font-normal"><span className="sr-only">Information</span></th>
                  <th scope="col" className="py-2 pr-2 font-semibold">Compte</th>
                  <th scope="col" className="py-2 font-semibold">Pièce</th>
                </tr>
              </thead>
              <tbody>
                {r.rows.map((row) => (
                  <tr key={row.label} className="border-b border-border last:border-0">
                    <th scope="row" className="py-2.5 align-top font-normal text-muted-foreground">{row.label}</th>
                    <td className="break-words py-2.5 pr-2 align-top">{row.account}</td>
                    <td className={`break-words py-2.5 align-top ${row.check === "match" ? "" : "font-semibold text-destructive"}`}>{row.piece}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {r.toCheck.length > 0 && (
              <>
                <h4 className="mt-5 text-base font-semibold text-foreground">À regarder aussi</h4>
                <ul className="mt-2 space-y-2">
                  {r.toCheck.map((t) => <li key={t} className="flex gap-2.5 text-base"><CircleAlert aria-hidden className="mt-1 h-4 w-4 shrink-0 text-destructive" />{t}</li>)}
                </ul>
              </>
            )}
            {r.good.length > 0 && (
              <>
                <h4 className="mt-5 text-base font-semibold text-foreground">{r.toCheck.length > 0 ? "Ce qui est bon" : "Le reste est bon"}</h4>
                <ul className="mt-2 space-y-2">
                  {r.good.map((t) => <li key={t} className="flex gap-2.5 text-base"><Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-primary" />{t}</li>)}
                </ul>
              </>
            )}
          </>
        ) : (
          <>
            <h3 className={H2}>La pièce manque</h3>
            <p className="mt-1.5 text-base leading-relaxed text-foreground">Le selfie est arrivé seul. « Relancer » demande la pièce par notification et par email.</p>
          </>
        )}
        <div className="mt-6 flex flex-wrap gap-2.5">
          {p.docPath ? (
            <>
              <Button size="sm" className="h-12 px-5 text-base" disabled={p.busy} onClick={p.onApprove}>Valider</Button>
              <Button size="sm" variant="outline" className="h-12 px-5 text-base" disabled={p.busy} onClick={p.onWrite}>Écrire à {p.firstName}</Button>
              <Button size="sm" variant="outline" className="h-12 px-5 text-base" disabled={p.busy} onClick={p.onReject}>Refuser</Button>
            </>
          ) : (
            <>
              <Button size="sm" className="h-12 px-5 text-base" disabled={p.busy} onClick={p.onRemind}>Relancer</Button>
              <Button size="sm" variant="outline" className="h-12 px-5 text-base" disabled={p.busy} onClick={p.onWrite}>Écrire à {p.firstName}</Button>
            </>
          )}
        </div>
        {p.history.length > 0 && (
          <details className="mt-5 border-t border-border pt-3 text-[15px]">
            <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-foreground">Envois précédents ({p.history.length})</summary>
            <ol className="space-y-1.5 text-muted-foreground">{p.history.map((h) => <li key={h.ts}>{h.text}</li>)}</ol>
          </details>
        )}
      </div>
    </article>
  );
};
