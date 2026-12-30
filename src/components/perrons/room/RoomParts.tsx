/** Lot PER3 : briques de l'écran du groupe. */
import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { nameOf } from "@/lib/perronRoom";

export const TITLE = "font-heading text-[28px] font-semibold leading-tight text-foreground [text-wrap:balance] sm:text-[34px]";
export const TEXT = "text-[17px] leading-relaxed text-foreground";
export const NOTE = "text-[15px] leading-relaxed text-muted-foreground";
export const FIELD = "h-[52px] w-full border-0 border-b-2 border-input bg-transparent px-0.5 font-heading text-[21px] text-foreground focus-visible:border-primary focus-visible:outline-none";

/** Le brassard, posé sur le bas du portrait. */
export const Armband = ({ size = 34 }: { size?: number }) => (
  <svg aria-hidden="true" width={size} height={size * 0.48} viewBox="0 0 62 30">
    <path d="M3 6C14 1.500 45 1 59 5l1.500 19C45 29.500 16 30 2 25.500Z" fill="#B4653A" />
    <path d="M5 10.500c14-4 40-4.300 53-1M5 21.500c14 3.700 40 3.400 53-.5" fill="none" stroke="#FAF8F5" strokeWidth="1.100" opacity=".75" />
    <text x="31" y="21" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontSize="17" fontWeight="700" fill="#FFFFFF">C</text>
  </svg>
);

export function Portrait({ person, size = 52, captain = false, className }: { person: { first_name: string | null; avatar_url: string | null }; size?: number; captain?: boolean; className?: string }) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      <Avatar className="h-full w-full border-[3px] border-background">
        <AvatarImage src={person.avatar_url ?? undefined} alt="" className="object-cover" />
        <AvatarFallback className="bg-[#EFE6D8] font-heading font-semibold text-[#7A5233]" style={{ fontSize: size * 0.42 }}>{nameOf(person).charAt(0)}</AvatarFallback>
      </Avatar>
      {captain && <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2"><Armband size={size * 0.62} /></span>}
    </span>
  );
}

/** L'étape du moment : une phrase, un geste, sur un lavis bord à bord. */
export const StageBand = ({ title, children, tone = "sand" }: { title: string; children?: ReactNode; tone?: "sand" | "sage" }) => (
  <section aria-label="Où en est le groupe" className={cn("-mx-5 flex flex-col items-start gap-3 px-5 py-6 sm:mx-0 sm:rounded-[28px] sm:px-8", tone === "sage" ? "bg-primary/10" : "bg-accent/50")} data-testid="room-stage">
    <h2 className={TITLE}>{title}</h2>
    {children}
  </section>
);
