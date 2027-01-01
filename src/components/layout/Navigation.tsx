import { trackEvent } from "@/lib/analytics";
import { NavLink, Link, useLocation, useNavigate } from "@/lib/router-compat";
import {
  Home, Search, Calendar, MessageSquare, User,
  PawPrint, Handshake, MoreHorizontal, Crown, Plus, Globe, CalendarCheck,
  Menu as MenuIcon, MessageCircle,
} from "lucide-react";
import { isLookOn } from "@/lib/lookPreview";
import { lookMenuBadge, lookSecondTab } from "@/lib/lookMenu";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Suspense, useLayoutEffect, useRef, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useNavBadgeCounts } from "@/hooks/useNavBadgeCounts";
import { useChromeVisibility } from "./ChromeVisibility";
import { bottomNavFab, isFabHidden } from "@/lib/bottomNavFab";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { OUTINGS_FLAG } from "@/lib/outingsFlag";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import {
  buildNavGroups,
  flattenNavGroups,
  entryBadge,
  FIND_SIT_PATH,
  sheetBadge,
  type NavBadgeValues,
} from "@/lib/navModel";

const LookMenu = lazy(() => import("@/components/look/LookMenu"));
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import FeedbackDialog from "@/components/feedback/FeedbackDialog";
import { useSubscriptionAccess } from "@/hooks/useSubscriptionAccess";
import PremiumGateDialog from "@/components/premium/PremiumGateDialog";
import ActivateRoleDialog from "@/components/premium/ActivateRoleDialog";

// ── Barre de navigation basse mobile ──
export const BottomNav = () => {
  const location = useLocation();
  const { user, activeRole, setActiveRole } = useAuth();
  const { hasAccess } = useSubscriptionAccess();
  const { unreadCount, ownerInboxCount, sitterActionCount, missionBadgeCount } =
    useNavBadgeCounts(user?.id);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [gateFeature, setGateFeature] = useState("");
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [roleDialogTarget, setRoleDialogTarget] = useState<"gardien" | "proprio">("proprio");

  const effectiveRole = user?.role === "both" ? activeRole : user?.role;
  const sitsBadge = effectiveRole === "owner" ? ownerInboxCount : sitterActionCount;
  const navBadges: NavBadgeValues = {
    sits: sitsBadge,
    messages: unreadCount,
    entraide: missionBadgeCount,
  };

  const navigate = useNavigate();

  // La barre basse est rendue sans condition, sur toutes les routes. Aucune
  // lecture de défilement, aucun observateur, aucune boucle d'animation : la
  // navigation principale ne doit jamais dépendre d'un mécanisme que le
  // navigateur peut suspendre. Le recouvrement des boutons du hero est réglé
  // par la géométrie du hero, pas par du code au runtime.

  // Un écran plein cadre (fil de messagerie mobile) peut demander le retrait
  // complet de la barre basse et de son bouton flottant, pour ne jamais
  // recouvrir une zone de saisie.
  const { bottomNavHidden } = useChromeVisibility();

  // Hauteur réelle de la pilule exposée en variable CSS, pour que les barres
  // d'action collantes des pages s'empilent au dessus sans valeur en dur.
  const pillRef = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    if (bottomNavHidden) {
      document.documentElement.style.setProperty("--bottom-nav-h", "0px");
      return;
    }
    const el = pillRef.current;
    if (!el) return;

    const apply = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--bottom-nav-h", `${h}px`);
    };
    apply();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(apply);
      ro.observe(el);
    }
    window.addEventListener("resize", apply);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", apply);
      document.documentElement.style.setProperty("--bottom-nav-h", "0px");
    };
  }, [bottomNavHidden]);

  // Dock : 4 onglets role-aware + FAB contextuel + feuille Plus
  const isOwnerView = effectiveRole === "owner";
  const path = location.pathname;

  // FAB contextuel : libellé et destination s'adaptent à la section et au rôle.
  // « Publier » pour les deux rôles (lot PUB-R2, 20/12/2026) ; un coup de main
  // sur l'entraide, une sortie sur l'onglet Sorties.
  const fab = bottomNavFab(path, isOwnerView);

  // 2 onglets à gauche du FAB
  // Lot LIS3 : avec l'allure « pinceau », navigation à deux étages (maquette « Navigation après ») :
  // Accueil, Gardiens ou Annonces, Publier, Messages, Menu ; Mes annonces et Entraide passent dans le menu.
  const look = isLookOn();
  const second = lookSecondTab(isOwnerView ? "owner" : "sitter");
  const leftTabs = [
    { to: "/dashboard", icon: Home, label: "Accueil", badge: isOwnerView ? ownerInboxCount : 0 },
    look
      ? { to: second.to, icon: isOwnerView ? Search : Calendar, label: second.label, badge: 0 }
      : isOwnerView
      ? { to: "/sits", icon: Calendar, label: "Annonces", badge: ownerInboxCount }
      : { to: "/search", icon: Search, label: "Recherche", badge: 0 },
  ];

  // 1 onglet à droite du FAB (la feuille Plus est le 4e slot)
  const rightTabs = look
    ? [{ to: "/messages", icon: MessageCircle, label: "Messages", badge: unreadCount }]
    : [{ to: "/petites-missions", icon: Handshake, label: "Entraide", badge: missionBadgeCount }];

  const fabHidden = isFabHidden(path);

  // Pastille du bouton Plus : somme exacte des pastilles visibles dans la
  // feuille (voir navModel.sheetBadge), sans doublon.
  const isSitterLocked = effectiveRole === "sitter" && !hasAccess;
  const outingsOpen = useFeatureFlag(OUTINGS_FLAG).enabled;
  const { enabled: rewardsOpen } = useKeysEnabled();
  const sheetEntries = flattenNavGroups(
    buildNavGroups(isOwnerView ? "owner" : "sitter", isSitterLocked, outingsOpen, rewardsOpen)
  );
  const moreBadge = look ? lookMenuBadge(navBadges) : sheetBadge(navBadges);

  // Choix du rôle : même règle depuis la feuille d'avant et le menu de l'allure.
  const pickRole = (target: "owner" | "sitter") => {
    const has = user?.role === "both" || user?.role === target;
    if (has) {
      setActiveRole(target, "menu_plus");
      return;
    }
    setSheetOpen(false);
    setRoleDialogTarget(target === "owner" ? "proprio" : "gardien");
    setRoleDialogOpen(true);
  };

  const renderTab = (item: { to: string; icon: typeof Home; label: string; badge?: number }) => {
    const isActive = path === item.to || (path.startsWith(item.to + "/") && path !== FIND_SIT_PATH);
    const isGated = isSitterLocked && item.to === "/search";

    const inner = (
      <>
        {/* Indicateur d'onglet actif : barre fine en haut du slot */}
        <span
          className={cn(
            "absolute top-0 left-1/2 -translate-x-1/2 h-[3px] w-7 rounded-b-full bg-primary transition-all duration-300",
            isActive ? "opacity-100 scale-x-100" : "opacity-0 scale-x-50"
          )}
          aria-hidden="true"
        />
        <div className="relative">
          <item.icon className={cn(look ? "h-6 w-6" : "h-5 w-5", "transition-transform duration-200")} strokeWidth={isActive ? 2.2 : 1.8} />
          {isGated && <Crown className="h-[9px] w-[9px] text-warning absolute -top-1 -right-1.5" />}
          {item.badge !== undefined && item.badge > 0 && (
            <span className="absolute -top-1.5 -right-2 bg-destructive text-destructive-foreground text-[9px] rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1 font-bold tabular-nums border-2 border-card">
              {item.badge > 99 ? "99+" : item.badge}
            </span>
          )}
        </div>
        <span className={cn(look ? "text-[13px]" : "text-[10px]", "font-medium tracking-tight truncate max-w-full px-0.5 leading-tight")}>{item.label}</span>
      </>
    );

    const baseCls = cn(
      "flex flex-col items-center justify-center flex-1 h-full min-h-[44px] gap-1 relative min-w-0 pt-1.5 transition-colors active:scale-95 duration-150",
      isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
    );

    if (isGated) {
      return (
        <button
          key={item.to}
          type="button"
          onClick={() => { setGateFeature("la recherche d'annonces"); setGateOpen(true); }}
          className={baseCls}
        >
          {inner}
        </button>
      );
    }

    return (
      <NavLink key={item.to} to={item.to} className={baseCls}>
        {inner}
      </NavLink>
    );
  };

  // Retrait complet demandé par l'écran courant (fil de messagerie mobile).
  // La barre est en md:hidden, le desktop n'est donc pas concerné.
  if (bottomNavHidden) return null;

  const sheetItemCls = (active: boolean) =>
    cn(
      "flex items-center gap-3 px-4 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors relative",
      active
        ? "bg-primary/8 text-primary"
        : "text-muted-foreground hover:bg-accent hover:text-foreground"
    );

  return (
    <>
      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
      <PremiumGateDialog open={gateOpen} onClose={() => setGateOpen(false)} featureName={gateFeature} />
      <ActivateRoleDialog open={roleDialogOpen} onClose={() => setRoleDialogOpen(false)} targetRole={roleDialogTarget} />

      <nav
        ref={pillRef}
        className="md:hidden fixed bottom-[var(--cookie-banner-h,0px)] left-0 right-0 z-50 pointer-events-none px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        aria-label="Navigation mobile"
      >
        <div
          data-nav-pill
          className="pointer-events-auto mx-auto max-w-md bg-card border border-border/60 shadow-[0_20px_50px_-12px_hsl(var(--primary)/0.18)] rounded-3xl h-16 flex items-center justify-between px-1.5 relative"
        >
          {leftTabs.map(renderTab)}

          {/* FAB central, masqué quand la page porte déjà une action primaire */}
          {!fabHidden && (
          <div className="relative flex-1 flex justify-center -mt-7">
            <button
              type="button"
              onClick={() => {
                // Lot PUB-R1 : base de comparaison du rond central (« Dispo » puis « Publier »).
                void trackEvent("bottom_nav_fab_clicked", {
                  source: "bottom_nav",
                  metadata: { label: fab.label, to: fab.to, role: isOwnerView ? "owner" : "sitter", path },
                });
                navigate(fab.to);
              }}
              aria-label={fab.ariaLabel}
              className="group flex flex-col items-center justify-center"
            >
              <div
                data-look-fab={look ? "pinceau" : undefined}
                style={look ? { backgroundImage: "url(/look/pinceau-court.webp)", backgroundSize: "100% 100%" } : undefined}
                className={look
                  ? "w-[62px] h-[52px] flex items-center justify-center text-[hsl(40_60%_96%)] transition-transform duration-200 active:scale-90"
                  : "w-14 h-14 bg-primary rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center text-primary-foreground transition-all duration-200 active:scale-90 group-hover:shadow-xl group-hover:shadow-primary/40 group-hover:-translate-y-0.5"}
              >
                {fab.icon === "availability"
                  ? <CalendarCheck className="h-7 w-7" strokeWidth={2} />
                  : <Plus className="h-7 w-7 transition-transform duration-300 group-active:rotate-90" strokeWidth={2} />}
              </div>
              <span
                key={fab.label}
                className="mt-1.5 text-primary font-heading italic text-[12px] font-semibold tracking-tight leading-none animate-in fade-in slide-in-from-bottom-1 duration-300"
              >
                {fab.label}
              </span>
            </button>
          </div>
          )}

          {rightTabs.map(renderTab)}

          {/* Feuille Plus : même contenu que la barre latérale, source navModel */}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <button className="flex flex-col items-center justify-center flex-1 h-full min-h-[44px] gap-1 text-muted-foreground hover:text-foreground transition-colors min-w-0 relative pt-1.5 active:scale-95 duration-150">
                <div className="relative">
                  {look ? <MenuIcon className="h-6 w-6" strokeWidth={1.8} /> : <MoreHorizontal className="h-5 w-5" strokeWidth={1.8} />}
                  {moreBadge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-destructive text-destructive-foreground text-[9px] rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1 font-bold tabular-nums border-2 border-card">
                      {moreBadge > 99 ? "99+" : moreBadge}
                    </span>
                  )}
                </div>
                <span className={cn(look ? "text-[13px]" : "text-[10px]", "font-medium tracking-tight leading-tight")}>{look ? "Menu" : "Plus"}</span>
              </button>
            </SheetTrigger>

            <SheetContent side="bottom" className="rounded-t-2xl max-h-[80vh] overflow-y-auto">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Accueil du site, bascule de rôle et navigation principale.</SheetDescription>
              {look ? (
                <Suspense fallback={<div className="min-h-[420px]" aria-hidden />}>
                  <LookMenu
                    role={isOwnerView ? "owner" : "sitter"}
                    outingsOpen={outingsOpen}
                    rewardsOpen={rewardsOpen}
                    badges={navBadges}
                    onClose={() => setSheetOpen(false)}
                    onPickRole={pickRole}
                    onFeedback={() => setFeedbackOpen(true)}
                    onPremiumGate={(f) => { setGateFeature(f); setGateOpen(true); }}
                  />
                </Suspense>
              ) : (<>

              {/* Retour à l'accueil du site */}
              <Link
                to="/"
                onClick={() => setSheetOpen(false)}
                aria-label="Accueil du site"
                className="flex items-center gap-3 px-4 py-3 mb-3 min-h-[44px] rounded-lg text-sm font-medium text-foreground hover:bg-accent transition-colors"
              >
                <Globe className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                Accueil du site
              </Link>

              {/* Bascule de rôle */}
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2 font-medium">Profil actif</p>
                <div className="flex items-center bg-accent rounded-lg p-1 gap-1">
                  <button
                    onClick={() => {
                      if (user?.role === "both" || user?.role === "owner") {
                        setActiveRole("owner", "menu_plus");
                      } else {
                        setSheetOpen(false);
                        setRoleDialogTarget("proprio");
                        setRoleDialogOpen(true);
                      }
                    }}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                      (user?.role === "both" || user?.role === "owner") && activeRole === "owner"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : user?.role === "sitter"
                        ? "text-muted-foreground/60"
                        : "text-muted-foreground"
                    )}
                  >
                    <PawPrint className="h-4 w-4" /> Propriétaire
                    {user?.role === "sitter" && <Plus className="h-[11px] w-[11px]" />}
                  </button>
                  <button
                    onClick={() => {
                      if (user?.role === "both" || user?.role === "sitter") {
                        setActiveRole("sitter", "menu_plus");
                      } else {
                        setSheetOpen(false);
                        setRoleDialogTarget("gardien");
                        setRoleDialogOpen(true);
                      }
                    }}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                      (user?.role === "both" || user?.role === "sitter") && activeRole === "sitter"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : user?.role === "owner"
                        ? "text-muted-foreground/60"
                        : "text-muted-foreground"
                    )}
                  >
                    <User className="h-4 w-4" /> Gardien
                    {user?.role === "owner" && <Plus className="h-[11px] w-[11px]" />}
                  </button>
                </div>
              </div>

              {/* Les entrées de la barre latérale, même ordre, mêmes libellés */}
              <div className="space-y-1">
                {sheetEntries.map((entry) => {
                  const badge = entryBadge(entry, navBadges);
                  const inner = (
                    <>
                      <entry.icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                      <span className="flex-1 truncate text-left">{entry.label}</span>
                      {entry.beta && (
                        <span className="text-[11px] leading-none uppercase tracking-wider font-bold bg-warning/15 text-warning-foreground px-1.5 py-0.5 rounded">
                          Bêta
                        </span>
                      )}
                      {entry.premiumLock && (
                        <Crown className="h-[11px] w-[11px] text-warning ml-1" aria-hidden="true" />
                      )}
                      {badge > 0 && (
                        <span className="bg-destructive text-destructive-foreground text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-semibold tabular-nums">
                          {badge > 99 ? "99+" : badge}
                        </span>
                      )}
                    </>
                  );
                  // Verrou premium : même règle que la barre latérale,
                  // la feuille n'ouvre plus la recherche librement.
                  if (entry.premiumLock) {
                    return (
                      <button
                        key={entry.to}
                        type="button"
                        onClick={() => {
                          setSheetOpen(false);
                          setGateFeature(entry.premiumLock as string);
                          setGateOpen(true);
                        }}
                        className={cn(sheetItemCls(false), "w-full")}
                      >
                        {inner}
                      </button>
                    );
                  }
                  return (
                    <NavLink
                      key={entry.to}
                      to={entry.to}
                      onClick={() => setSheetOpen(false)}
                      className={({ isActive }) => sheetItemCls(isActive)}
                    >
                      {inner}
                    </NavLink>
                  );
                })}

                {/* Retour d'expérience */}
                <div className="border-t border-border/50 pt-3 mt-3">
                  <Button
                    variant="outline"
                    onClick={() => { setSheetOpen(false); setFeedbackOpen(true); }}
                    className="w-full justify-start gap-2 text-sm text-foreground/60 border-dashed hover:text-foreground hover:border-foreground/30"
                  >
                    <MessageSquare className="h-[15px] w-[15px]" />
                    Donner mon avis
                  </Button>
                </div>
              </div>
              </>)}
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </>
  );
};
