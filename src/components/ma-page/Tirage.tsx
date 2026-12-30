import type { ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { cn } from "@/lib/utils";
import { storageImageUrl } from "@/lib/storageImage";

const FRAME = "block w-[176px] shrink-0 bg-card p-2 pb-3 text-left text-[17px] leading-[1.3] shadow-[0_2px_10px_rgba(60,45,25,.16)] lg:w-[196px]";
const TURN = ["-rotate-[1.5deg]", "rotate-1", "-rotate-[.5deg]"];

/** Un tirage que l'on touche ; sans photo, il est vide, en pointillés, et dit ce qui irait là. */
export default function Tirage({ index, title, line, action, photo, alt, art, to, onClick, open }: {
  index: number; title: string; line?: string; action?: string; photo?: string | null; alt?: string; art?: string; to?: string; onClick?: () => void; open?: boolean;
}) {
  const inner: ReactNode = (
    <>
      {photo
        ? <img src={storageImageUrl(photo, { width: 400, height: 380 })} alt={alt ?? title} loading="lazy" width={400} height={380} className="block h-[168px] w-full object-cover lg:h-[190px]" />
        : <span className="flex h-[168px] items-center justify-center border-[1.5px] border-dashed border-secondary/60 bg-background lg:h-[190px]">{art ? <img src={art} alt="" loading="lazy" className="h-[82%] w-[70%] object-contain" /> : <span aria-hidden="true" className="font-heading text-[46px] leading-none text-secondary">+</span>}</span>}
      <span className="block px-0.5 pt-2">
        <span className="font-heading text-[18px] font-semibold">{title}</span>
        {line && <span className="block text-[16px] text-muted-foreground">{line}</span>}
        {action && <span className="block text-[16px] text-primary underline underline-offset-4">{action}</span>}
      </span>
    </>
  );
  const cls = cn(FRAME, TURN[index % 3], "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4");
  return to ? <Link to={to} className={cls}>{inner}</Link> : <button type="button" aria-expanded={open} onClick={onClick} className={cls}>{inner}</button>;
}

export const Strip = ({ label, children }: { label: string; children: ReactNode }) => (
  <div role="group" aria-label={label} tabIndex={0} className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-4 pt-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:flex-wrap lg:gap-6 lg:overflow-visible lg:px-0">{children}</div>
);
