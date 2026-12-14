import type { ReactNode } from "react";
import LookFold from "@/components/look/LookFold";

/**
 * Lot LIS12 (14/12/2026, revue de tous les écrans au téléphone, lot B) : replie un bloc au
 * téléphone avec l'allure, le laisse tel quel ailleurs. Le contenu reste dans la page.
 */
export default function LookMaybeFold({ on, id, title, sub, last = false, children }: {
  on: boolean;
  id: string;
  title: string;
  sub?: string | null;
  last?: boolean;
  children: ReactNode;
}) {
  if (!on) return <>{children}</>;
  return <LookFold id={id} title={title} sub={sub} last={last}>{children}</LookFold>;
}
