/** Lot TDB2 : les morceaux communs du nouvel accueil (photo, lignes, points, clé). */
import { useEffect, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { getOptimizedImageUrl } from "@/lib/imageOptim";
import { LOOK_ART, pinceauProps } from "@/lib/lookPreview";
import { savePhotoHint } from "@/lib/homePhotoHint";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import frise from "@/assets/aquarelles/village-frise-page-1600.webp";
import friseSmall from "@/assets/aquarelles/village-frise-page-800.webp";

export const EYEBROW = "text-[15px] font-semibold text-[#8A5D3B]";
export const SOFT = "text-[16px] leading-snug text-foreground/75";
export const LINK = "inline-flex min-h-[44px] items-center text-[16px] font-semibold text-primary underline underline-offset-4";

export const DESK_LINK = "hidden min-h-[44px] items-center text-[16px] font-semibold text-primary underline underline-offset-4 lg:inline-flex";

export const H1 = "m-0 text-balance font-heading text-[32px] font-semibold leading-[1.15] lg:text-[56px] lg:leading-[1.06]";
export const H2 = "m-0 font-heading text-[26px] font-semibold leading-tight lg:text-[38px]";
export const LEAD = "m-0 mt-2 text-[17px] leading-relaxed text-foreground/80 lg:mt-4 lg:text-[19px] lg:text-pretty";
/** Largeur commune des blocs de l'accueil : 1200 px utiles, les photos et la frise vont plus loin. */
export const WRAP = "mx-auto w-full max-w-[1264px] px-4 sm:px-5 lg:px-8";

/** Mesure unique : quel geste, dans quel espace. */
export function trackHome(space: "owner" | "sitter", key: string) {
  void trackEvent("dashboard_aussi_clicked", { source: "/dashboard", metadata: { key: `v2_${key}`, space } });
}

/** Photo de la maison, posée sur la page, sol de neige en hiver. */
export function HousePhoto({ src, alt, desktop, className }: { src: string; alt: string; desktop?: boolean; className?: string }) {
  const w = desktop ? 860 : 480;
  const url = getOptimizedImageUrl(src, w, 70);
  const set = src.includes("/storage/v1/object/public/") ? `${url} 1x, ${getOptimizedImageUrl(src, Math.round(w * 1.7), 60)} 2x` : undefined;
  useEffect(() => savePhotoHint(url, set), [url, set]);
  return (
    <div className={cn("relative overflow-hidden", desktop ? "rounded-t-[24px]" : "", className)} data-testid="home2-photo">
      <img
        src={url}
        srcSet={set}
        alt={alt}
        fetchPriority="high"
        decoding="async"
        className="block h-full w-full object-cover"
      />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[18%] bg-gradient-to-t from-background to-transparent" />
      <img src={LOOK_ART.neigeSol} alt="" aria-hidden="true" data-look-snow className="absolute inset-x-0 -bottom-px h-[46px] w-full object-cover object-top dark:hidden" />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[22px] bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}

export function BrushLink({ to, children, onClick }: { to: string; children: string; onClick?: () => void }) {
  // L'espace vit dans le conteneur : en hiver, la feuille de style fixe la marge du bouton lui-même.
  return (
    <div className="pt-4">
      <Link to={to} onClick={onClick} {...pinceauProps(children)} data-testid="home2-cta"
        className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full bg-primary px-6 text-center text-[18px] font-semibold text-primary-foreground lg:inline-flex lg:w-auto lg:min-w-[300px]">
        {children}
      </Link>
    </div>
  );
}

export function Heading({ children, side }: { children: ReactNode; side?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4">
      <h2 className="m-0 font-heading text-[22px] font-semibold leading-tight lg:text-[26px]">{children}</h2>
      {side}
    </div>
  );
}

/** Ligne qui mène à un geste : titre, précision, chevron. */
export function DoorRow({ to, onClick, title, sub, testId }: { to?: string; onClick?: () => void; title: string; sub?: string; testId?: string }) {
  const cls = "flex min-h-[68px] w-full items-center gap-3 border-b border-border py-2 text-left text-foreground no-underline";
  const inner = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[17px] font-semibold">{title}</span>
        {sub && <span className={SOFT}>{sub}</span>}
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </>
  );
  return to
    ? <Link to={to} onClick={onClick} className={cls} data-testid={testId}>{inner}</Link>
    : <button type="button" onClick={onClick} className={cls} data-testid={testId} aria-haspopup="dialog">{inner}</button>;
}

/** Une personne : portrait, prénom, une ou deux lignes. */
export function Face({ src, name, size = 60 }: { src?: string | null; name: string; size?: number }) {
  const style = { width: size, height: size };
  return src ? (
    <img src={getOptimizedImageUrl(src, size * 2, 70)} alt="" loading="lazy" decoding="async" style={style} className="shrink-0 rounded-full object-cover" />
  ) : (
    <span aria-hidden="true" style={style} className="flex shrink-0 items-center justify-center rounded-full bg-[#EFE6D8] font-heading text-[26px] font-semibold text-[#7A5233]">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/** Lot TDB3 : tête de page. À l'ordinateur, le texte à gauche et la photo jusqu'au bord droit de la fenêtre. */
export function Hero({ photo, alt, desktop, eyebrow, title, lead, children }: { photo?: string | null; alt: string; desktop: boolean; eyebrow?: ReactNode; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  const text = (
    <div className="flex min-w-0 flex-col">
      {eyebrow && <p className={cn("m-0 mb-1.5", EYEBROW)}>{eyebrow}</p>}
      <h1 className={H1}>{title}</h1>
      {lead && <p className={LEAD}>{lead}</p>}
      {children}
    </div>
  );
  if (!photo) return <div className={cn(WRAP, "pt-5 lg:pt-14")}><div className="lg:max-w-[720px]">{text}</div></div>;
  return (
    <div className="lg:grid lg:grid-cols-[minmax(32px,1fr)_minmax(0,450px)_64px_minmax(0,686px)_minmax(0,1fr)] lg:items-center" data-testid="home2-hero">
      <HousePhoto src={photo} alt={alt} desktop={desktop} className="h-[230px] lg:order-2 lg:col-span-2 lg:col-start-4 lg:row-start-1 lg:h-[clamp(400px,56vh,500px)] lg:rounded-none lg:rounded-tl-[24px]" />
      <div className="mt-2 px-4 sm:px-5 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:px-0 lg:py-6">{text}</div>
    </div>
  );
}

/** Le village, d'un bord à l'autre, peint sur le papier clair (absent du mode sombre) : il ferme la page, ou l'ouvre quand aucune maison n'est proche. */
export function Village({ top = false }: { top?: boolean }) {
  return (
    <div aria-hidden="true" className={cn("overflow-hidden dark:hidden", top ? "pt-3 lg:pt-6" : "mt-6 lg:mt-10")} data-testid="home2-village">
      <img src={friseSmall} srcSet={`${friseSmall} 800w, ${frise} 1600w`} sizes="(min-width: 1024px) 100vw, 800px" alt="" loading={top ? "eager" : "lazy"} decoding="async"
        className={cn("mx-auto block w-full max-w-[1760px] object-cover object-[28%_100%] lg:object-bottom", top ? "h-[170px] lg:h-[clamp(240px,38vh,360px)]" : "h-[120px] lg:h-[340px]")} />
    </div>
  );
}
