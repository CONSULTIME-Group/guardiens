/** Cadre et phrase du haut des pages de l'admin (lots OUT4 et OUT5). */
import type { ReactNode } from "react";

export const LINK = "inline-flex min-h-11 items-center rounded text-base font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const Panel = ({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) => (
  <section className="min-w-0 rounded-2xl border border-border bg-card px-4 pb-2 pt-4 sm:px-6 sm:pt-5" aria-label={title}>
    <h2 className="font-heading text-xl font-semibold text-foreground sm:text-[22px]">{title}</h2>
    {intro && <p className="mt-1 text-[15px] text-muted-foreground">{intro}</p>}
    {children}
  </section>
);
export const Headline = ({ lead, detail, wait }: { lead?: string; detail?: string; wait?: string }) => (
  <p className="mb-6 max-w-[680px] text-[17px] leading-relaxed text-foreground sm:text-lg" data-testid="page-headline">
    {lead ? <><strong>{lead}</strong>{detail ? ` ${detail}` : ""}</> : wait}
  </p>
);
