/** Lot CLE15 : la clé de Visage connu se complète (clé, ruban, nom). Ce qui reste à gagner est au crayon. */
import { Check } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { BROWN, GOLD, PAPER, TORN_BOTTOM } from "@/components/keys/Carnet";
import { CARNET_PATH } from "@/lib/keysCarnet";
import type { FirstKey } from "@/lib/firstKey";
import { cn } from "@/lib/utils";

const LINK = "inline-flex min-h-[44px] items-center text-[17px] font-semibold text-primary underline underline-offset-4";
const src = (n: number, size: 240 | 480) => `/cles/cle-a-votre-nom-${n}-${size}.webp`;

function KeySteps({ k }: { k: FirstKey }) {
  const rows = [
    { label: "La clé", done: true, now: false },
    { label: "Le ruban", done: k.ribbon, now: k.current === "ribbon" },
    { label: "Votre nom", done: false, now: k.current === "name" },
  ];
  return (
    <ol className="m-0 flex list-none gap-2 p-0" data-testid="first-key-steps">
      {rows.map((r) => (
        <li key={r.label} className="min-w-0 flex-1">
          <span aria-hidden="true" className={cn("block h-2.5 rounded-full", r.done ? "bg-primary" : "bg-[#E8DCC8]")} style={r.now ? { background: `repeating-linear-gradient(115deg, ${GOLD} 0 5px, #E3C27C 5px 10px)` } : undefined} />
          <span className={cn("mt-1.5 flex items-center gap-1 text-[15px]", r.done ? "font-semibold text-primary" : r.now ? "font-semibold text-[#7A5A1E]" : "text-foreground/75")}>
            {r.done && <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />}{r.label}<span className="sr-only">{r.done ? ", obtenu" : ", à venir"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export interface FirstKeyBandProps {
  k: FirstKey;
  eyebrow: string;
  title: string;
  done?: boolean;
  gain?: number | null;
  /** Explication du geste quand l'écran ne le propose pas déjà. */
  why?: string | null;
  cta?: { to: string; label: string; onClick?: () => void } | null;
  onLink?: () => void;
}

export default function FirstKeyBand({ k, eyebrow, title, done, gain, why, cta, onLink }: FirstKeyBandProps) {
  // Une seule porte par bloc : celle du geste, sinon celle du ruban.
  const link = cta ? null : k.link;
  return (
    <section data-testid="week-gesture" data-first-key={k.current} aria-labelledby="week-gesture-title"
      className="mt-7 px-4 pb-8 pt-5 lg:mt-10 lg:px-7 lg:pb-9" style={{ background: PAPER, clipPath: TORN_BOTTOM }}>
      <div className="grid grid-cols-[100px_minmax(0,1fr)] items-center gap-4 lg:grid-cols-[112px_minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-8">
        <Link to={CARNET_PATH} aria-label="Centre de récompenses" className="shrink-0">
          <img src={src(k.image, 240)} alt="" width={100} height={110} className="h-[110px] w-[100px] object-contain" />
        </Link>
        <div className="min-w-0">
          <p className="m-0 text-[15px] font-semibold" style={{ color: BROWN }}>{eyebrow}</p>
          <h2 id="week-gesture-title" className="m-0 mt-0.5 font-heading text-[21px] font-semibold leading-tight lg:text-[24px]">
            {done ? <span className="inline-flex items-start gap-2"><Check className="mt-0.5 h-6 w-6 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" />{title}</span> : title}
          </h2>
          {gain ? <p className="m-0 mt-1.5 font-heading text-[20px] font-semibold leading-none text-[#7A5A1E]">+{gain} points</p> : null}
        </div>
        <div className="col-span-2 min-w-0 lg:col-span-1">
          {why && <p className={cn("m-0 text-[16px] leading-snug text-foreground/80", cta ? "mb-1" : "mb-4")}>{why}</p>}
          {cta && <p className="m-0 mb-3"><Link to={cta.to} onClick={cta.onClick} className={LINK}>{cta.label}</Link></p>}
          <KeySteps k={k} />
          <p className="m-0 mt-2.5 text-[16px] leading-snug text-foreground/80" data-testid="week-gesture-progress">{k.text}</p>
          {link && <Link to={link.to} onClick={onLink} className={LINK}>{link.label}</Link>}
        </div>
      </div>
    </section>
  );
}

/** Le jour où la clé est complète : le prénom est écrit sur l'étiquette. */
export function KeyCompleteBand({ firstName, profileHref, shown }: { firstName: string | null; profileHref: string; shown: boolean }) {
  return (
    <section data-testid="key-complete" aria-labelledby="key-complete-title"
      className="mt-7 px-5 pb-10 pt-6 text-center lg:mt-10 lg:flex lg:items-center lg:justify-center lg:gap-10 lg:text-left" style={{ background: PAPER, clipPath: TORN_BOTTOM }}>
      <span className="relative inline-block h-[210px] w-[190px] shrink-0">
        <img src={src(3, 480)} alt="" width={190} height={210} className="h-full w-full object-contain" />
        {firstName && firstName.length <= 12 && (
          <span aria-hidden="true" className="absolute left-[58%] top-[57%] w-[26%] -rotate-[20deg] whitespace-nowrap text-center font-heading italic text-[#5A3517]" style={{ fontSize: Math.min(12, 86 / Math.max(7, firstName.length)) }}>{firstName}</span>
        )}
      </span>
      <div>
        <p className="m-0 mt-3 text-[15px] font-semibold" style={{ color: BROWN }}>La clé à votre nom</p>
        <h2 id="key-complete-title" className="m-0 mt-1 font-heading text-[28px] font-semibold leading-tight">Vous êtes Visage connu</h2>
        <p className="m-0 mt-2 max-w-[440px] text-[17px] leading-snug text-foreground/80">{shown ? "Merci pour ce premier geste confirmé. Votre grade se voit maintenant sur votre profil et vos candidatures." : "Merci pour ce premier geste confirmé. Votre clé est complète."}</p>
        <Link to={profileHref} className={LINK}>Voir mon profil</Link>
      </div>
    </section>
  );
}
