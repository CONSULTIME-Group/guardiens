import { Suspense, useState } from "react";
import { ChevronDown, Crown, Plus } from "lucide-react";
import { Link, useLocation, useNavigate } from "@/lib/router-compat";
import { trackEvent } from "@/lib/analytics";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { useNavBadgeCounts } from "@/hooks/useNavBadgeCounts";
import { useSubscriptionAccess } from "@/hooks/useSubscriptionAccess";
import { MemberSidebarSeason } from "@/components/season/HeroSnow";
import { OUTINGS_FLAG } from "@/lib/outingsFlag";
import type { NavBadgeValues } from "@/lib/navModel";
import { PUBLISH_PATH } from "@/lib/publishChoices";
import { buildSidebar, DISCOVER_ICON as DiscoverIcon, DISCOVER_LABEL, isEntryActive, type SidebarEntry } from "@/lib/sidebarModel";
import { Button } from "@/components/ui/button";
import FeedbackDialog from "@/components/feedback/FeedbackDialog";
import ActivateRoleDialog from "@/components/premium/ActivateRoleDialog";
import PremiumGateDialog from "@/components/premium/PremiumGateDialog";
import AlmaEntry from "@/components/ai/alma/AlmaEntry";
import BrandWordmark from "./BrandWordmark";
import UserMenu from "./UserMenu";

// Lazy : NotificationBell tire date-fns. On évite vendor-date dans l'entry.
const MemberPhotoEntry = lazy(() => import("@/components/photo/MemberPhotoEntry"));
const NotificationBell = lazy(() => import("./NotificationBell"));
const KeysIdentityBits = lazy(() => import("@/components/keys/Carnet").then((m) => ({ default: m.KeysIdentityBits })));

const ROW = "flex w-full items-center gap-3 min-h-10 px-3.5 py-1 rounded-lg text-[15.5px] leading-tight text-left font-medium transition-colors";
const REST = "text-foreground/80 hover:bg-accent hover:text-foreground";
const ACTIVE = "bg-primary/10 text-primary font-semibold";

/**
 * Lot D3 (09/11/2026) : sur l'accueil, le bouton « Publier » du menu passe en
 * contour, l'accueil porte déjà le seul bouton plein de l'écran.
 */
export const sidebarPublishVariant = (pathname: string): "default" | "outline" =>
  pathname === "/dashboard" ? "outline" : "default";

/**
 * Lot NAV1 (27/12/2026) : menu de l'espace membre à l'ordinateur. Chaque chose a une seule
 * place : le compte derrière le prénom, le grade sous « Centre de récompenses », les messages
 * sur leur lien. Le choix de l'espace ne s'affiche que pour les comptes « les deux ».
 */
export const Sidebar = ({ showHeaderBells = true }: { showHeaderBells?: boolean }) => {
  const { user, activeRole, setActiveRole } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { hasAccess } = useSubscriptionAccess();
  const { unreadCount, ownerInboxCount, sitterActionCount, missionBadgeCount } = useNavBadgeCounts(user?.id);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [gateFeature, setGateFeature] = useState<string | null>(null);
  const [sitterDialogOpen, setSitterDialogOpen] = useState(false);
  const outingsOpen = useFeatureFlag(OUTINGS_FLAG).enabled;
  const { enabled: rewardsOpen } = useKeysEnabled();

  const role = (user?.role === "both" ? activeRole : user?.role) === "owner" ? "owner" : "sitter";
  const badges: NavBadgeValues = {
    sits: role === "owner" ? ownerInboxCount : sitterActionCount,
    messages: unreadCount,
    entraide: missionBadgeCount,
  };
  const { main, discover } = buildSidebar(role, { searchLocked: role === "sitter" && !hasAccess, outingsOpen, rewardsOpen });

  // Ouvert par le membre, ou de lui-même sur une de ses pages.
  const [discoverChoice, setDiscoverChoice] = useState<boolean | null>(null);
  const discoverOpen = discoverChoice ?? discover.some((d) => isEntryActive(pathname, d));

  const track = (key: string) => void trackEvent("sidebar_menu_clicked", { metadata: { key, role } });

  const renderEntry = (entry: SidebarEntry) => {
    const active = isEntryActive(pathname, entry);
    const badge = entry.badgeKey ? badges[entry.badgeKey] : 0;
    const content = (
      <>
        <entry.icon className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block truncate">{entry.label}</span>
          {entry.key === "recompenses" && (
            <Suspense fallback={null}>
              <KeysIdentityBits part="text" />
            </Suspense>
          )}
        </span>
        {entry.premiumLock && <Crown className="h-[11px] w-[11px] shrink-0 text-warning" aria-hidden="true" />}
        {badge > 0 && (
          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-semibold tabular-nums text-destructive-foreground">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </>
    );
    if (entry.premiumLock) {
      return (
        <button key={entry.key} type="button" onClick={() => { track(entry.key); setGateFeature(entry.premiumLock!); }} className={cn(ROW, REST)}>
          {content}
        </button>
      );
    }
    return (
      <Link key={entry.key} to={entry.to} onClick={() => track(entry.key)} aria-current={active ? "page" : undefined} className={cn(ROW, active ? ACTIVE : REST)}>
        {content}
      </Link>
    );
  };

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card h-screen sticky top-0">
      <div className="flex shrink-0 items-center justify-between pl-5 pr-3 pt-3.5 pb-2.5">
        <Link to="/" aria-label="Guardiens, accueil" className="font-heading text-2xl font-bold tracking-tight rounded-md transition-colors hover:opacity-80">
          <BrandWordmark
            heightClass="h-10 inline-block align-middle"
            text={<><span className="text-primary" aria-hidden="true">g</span><span className="text-foreground" aria-hidden="true">uardiens</span></>}
          />
        </Link>
        {showHeaderBells && (
          <Suspense fallback={<div className="w-9 h-9" aria-hidden />}>
            <NotificationBell />
          </Suspense>
        )}
      </div>

      <div className="mx-3 mb-2.5 flex shrink-0 items-center gap-1 rounded-2xl border border-[#EADFCD] bg-[#FBF6EC] py-1.5 pl-2.5 pr-1 dark:border-border dark:bg-muted" data-testid="sidebar-identity">
        {/* Lot PHOTO7 : le tirage ouvre le profil, ou le choix d'une photo s'il est vide. */}
        <Suspense fallback={<div className="h-[70px] w-[50px] shrink-0" aria-hidden />}>
          <MemberPhotoEntry width={42} surface="side_menu" />
        </Suspense>
        <UserMenu card onSelectEntry={track} onBecomeSitter={() => setSitterDialogOpen(true)} />
      </div>

      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
      <PremiumGateDialog open={gateFeature !== null} onClose={() => setGateFeature(null)} featureName={gateFeature ?? ""} />
      <ActivateRoleDialog open={sitterDialogOpen} onClose={() => setSitterDialogOpen(false)} targetRole="gardien" />

      {user?.role === "both" && (
        <div className="mx-3 mb-2.5 flex shrink-0 rounded-xl border border-border bg-card p-[3px]" role="group" aria-label="Espace" data-testid="sidebar-role">
          {([["sitter", "Je garde"], ["owner", "Je fais garder"]] as const).map(([target, label]) => (
            <button
              key={target}
              type="button"
              aria-pressed={role === target}
              onClick={() => setActiveRole(target, "menu_lateral")}
              className={cn(
                "min-h-9 flex-1 rounded-[9px] text-[14.5px]",
                role === target ? "bg-foreground font-semibold text-background" : "font-medium text-foreground/80 hover:bg-accent",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="shrink-0 px-3 pb-2">
        <Button variant={sidebarPublishVariant(pathname)} className="w-full gap-2" onClick={() => { track("publier"); navigate(PUBLISH_PATH); }}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Publier
        </Button>
        <AlmaEntry variant="menu" origin="menu" className="mt-2" />
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-2.5 py-1" aria-label="Navigation principale">
        {main.map(renderEntry)}
        <button
          type="button"
          onClick={() => { track("decouvrir"); setDiscoverChoice(!discoverOpen); }}
          aria-expanded={discoverOpen}
          aria-controls="sidebar-decouvrir"
          className={cn(ROW, REST)}
        >
          <DiscoverIcon className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <span className="flex-1">{DISCOVER_LABEL}</span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none", discoverOpen && "rotate-180")} aria-hidden="true" />
        </button>
        <div id="sidebar-decouvrir" hidden={!discoverOpen}>
          {discover.map((d) => {
            const active = isEntryActive(pathname, d);
            return (
              <Link
                key={d.key}
                to={d.to}
                onClick={() => track(d.key)}
                aria-current={active ? "page" : undefined}
                className={cn("flex min-h-9 items-center rounded-lg pl-[46px] pr-3 text-[15px] transition-colors", active ? ACTIVE : REST)}
              >
                {d.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Lot NAV1 : le décor de saison laisse la place aux liens, il ne paraît que s'il en reste. */}
      {!discoverOpen && (
        <div className="hidden shrink-0 [@media(min-height:720px)]:block">
          <MemberSidebarSeason />
        </div>
      )}
      <button
        type="button"
        onClick={() => setFeedbackOpen(true)}
        className="min-h-11 shrink-0 border-t border-border px-6 text-left text-[14.5px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Donner mon avis
      </button>
    </aside>
  );
};
