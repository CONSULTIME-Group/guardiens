import { Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useQuery } from "@tanstack/react-query";
import { MOBILE_AUTH_BTN, NAV_DEFS } from "./PublicHeader";
import { MENU_MORE } from "@/lib/publicNav";
import { countOpenSits, onlineLine, useOnlineNow } from "@/lib/onlineNow";
import { visibleToPublic } from "../../../supabase/functions/_shared/missionSensitivity.js";
import { FAMILY_ART } from "@/components/perrons/PerronUI";
import porte from "@/assets/sorties/porte-200.webp";
import valise from "@/assets/sorties/valise-200.webp";

const MENU_ART = { ...FAMILY_ART, porte, valise };

/**
 * Lot perf 6 : menu mobile du header public, chargé à la demande (Radix
 * Dialog hors de l'entrée du site). Le bouton qui l'ouvre reste dans
 * PublicHeader ; même contenu et mêmes libellés qu'avant.
 */
/** Lot BARRE1 : au-dessus du bandeau cookies (z 1300), qui recouvrait « Créer mon compte ». */
const ABOVE_COOKIE_BANNER = "z-[1310]";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isActive: (path: string) => boolean;
  /** Lot BARRE1 : mesure de l'entrée touchée. */
  onNavigate: (to: string) => void;
  authChecked: boolean;
  hasSession: boolean;
  mySpaceLabel: string;
  loginLabel: string;
  registerLabel: string;
  bells: ReactNode;
}

export default function PublicMobileMenu({ open, onOpenChange, isActive, onNavigate, authChecked, hasSession, mySpaceLabel, loginLabel, registerLabel, bells }: Props) {
  const { t } = useTranslation();
  // Ce qui est en ligne se lit à l'ouverture, une fois.
  const { data: now } = useOnlineNow(open);
  const { data: sits } = useQuery({ queryKey: ["open-sits-count"], enabled: open, staleTime: 5 * 60 * 1000, queryFn: countOpenSits });
  const online = onlineLine(sits, now?.needs.filter((n) => visibleToPublic(n, hasSession)).length);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" overlayClassName={ABOVE_COOKIE_BANNER} className={`${ABOVE_COOKIE_BANNER} w-[min(94vw,24rem)] overflow-y-auto border-primary/20 bg-background p-0 [&>button]:hidden`}>
              <div className="flex min-h-full flex-col px-6 pb-8 pt-6">
                <div className="flex min-h-11 items-center justify-between border-b border-border pb-4">
                  <SheetTitle className="font-heading text-2xl font-bold">Navigation</SheetTitle>
                  <SheetClose asChild>
                    <Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Fermer la navigation">
                      <X className="h-5 w-5" />
                    </Button>
                  </SheetClose>
                </div>

                <nav aria-label="Navigation mobile" className="flex flex-1 flex-col py-5 font-body">
                  {NAV_DEFS.filter((l) => l.art).map((l) => (
                    <SheetClose asChild key={l.to}>
                      <Link
                        to={l.to}
                        onClick={() => onNavigate(l.to)}
                        aria-current={isActive(l.to) ? "page" : undefined}
                        className={`flex min-h-[84px] items-center gap-3 rounded-xl px-1 py-1.5 ${isActive(l.to) ? "bg-primary/10" : "hover:bg-accent/40"}`}
                      >
                        <img src={MENU_ART[l.art!]} alt="" width={72} height={64} className="h-16 w-[72px] shrink-0 object-contain" />
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className={`font-heading text-[21px] font-semibold leading-tight ${isActive(l.to) ? "text-primary" : "text-foreground"}`}>{t(`nav.${l.shortKey ?? l.key}`)}</span>
                          <span className="text-base leading-snug text-muted-foreground">{(l.key === "listings" && online) || l.line}</span>
                        </span>
                      </Link>
                    </SheetClose>
                  ))}
                  <SheetClose asChild>
                    <Link to="/tarifs" onClick={() => onNavigate("/tarifs")} aria-current={isActive("/tarifs") ? "page" : undefined} className="mt-2 flex min-h-12 flex-wrap items-center justify-between gap-x-3 border-t border-border px-1 pt-2 text-base">
                      <span className="font-semibold text-primary underline underline-offset-4">{t("nav.pricing")}</span>
                      <span className="text-foreground">Guardiens est gratuit</span>
                    </Link>
                  </SheetClose>

                  <div className="mt-2 border-t border-border pt-5">
                    {!authChecked ? (
                      <div className="h-12 w-full rounded-md bg-muted/40 animate-pulse" aria-hidden="true" />
                    ) : hasSession ? (
                      <SheetClose asChild>
                        <Button asChild className={MOBILE_AUTH_BTN}>
                          <Link to="/dashboard" onClick={() => onNavigate("/dashboard")}>{mySpaceLabel}</Link>
                        </Button>
                      </SheetClose>
                    ) : (
                      <div className="space-y-3">
                        <SheetClose asChild>
                          <Button asChild variant="outline" className={MOBILE_AUTH_BTN}>
                            <Link to="/login" onClick={() => onNavigate("/login")}>{loginLabel}</Link>
                          </Button>
                        </SheetClose>
                        <SheetClose asChild>
                          <Button asChild className={MOBILE_AUTH_BTN}>
                            <Link to="/inscription" onClick={() => onNavigate("/inscription")}>{registerLabel}</Link>
                          </Button>
                        </SheetClose>
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-x-6">
                      {MENU_MORE.map((l) => (
                        <SheetClose asChild key={l.to}>
                          <Link to={l.to} onClick={() => onNavigate(l.to)} aria-current={isActive(l.to) ? "page" : undefined} className="inline-flex min-h-11 items-center text-base font-medium text-primary underline underline-offset-4">{l.label}</Link>
                        </SheetClose>
                      ))}
                    </div>
                    {bells && <div className="mt-4 flex items-center justify-center gap-2">{bells}</div>}
                  </div>
                </nav>
              </div>
            </SheetContent>
    </Sheet>
  );
}
