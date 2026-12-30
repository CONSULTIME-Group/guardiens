import { Suspense, type ComponentProps } from "react";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import type AlmaEntryType from "./AlmaEntry";

/** Lot ALM14 : le portrait d'Alma ne part pas avec le démarrage du site (en-têtes chargés par toutes les pages). Sa place est gardée, rien ne bouge à son arrivée. */
const AlmaEntry = lazyWithRetry(() => import("./AlmaEntry"), "AlmaEntry");

export default function LazyAlmaEntry(props: Omit<ComponentProps<typeof AlmaEntryType>, "variant" | "className">) {
  return (
    <Suspense fallback={<span aria-hidden="true" className="h-11 w-11 shrink-0" />}>
      <AlmaEntry {...props} />
    </Suspense>
  );
}
