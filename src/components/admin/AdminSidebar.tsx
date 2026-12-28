import { useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation } from "@/lib/router-compat";
import {
  ArrowLeft, BarChart3, Bug, CalendarCheck, ChevronLeft, ChevronRight, ClipboardList, Handshake,
  LayoutDashboard, LogOut, Mail, Megaphone, Sparkles, Users, Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkList, workListBadgeLabel, workListBadgeText } from "@/hooks/useWorkList";
import { AdminBadgePill, AdminNewsPill } from "./AdminBadgePill";
import { newsLabel, newsText, useAdminNews, type AdminNewsKey, type AdminNews } from "@/hooks/useAdminNews";
import { isToolPath } from "@/lib/admin/toolsCatalog";

export const TOOLS_PATH = "/admin/outils";

export interface NavItem {
  to: string;
  icon: React.ElementType;
  label: string;
  end?: boolean;
  /** Lot ADM14 : l'entrée porte la pastille unique, longueur de la liste de travail. */
  workList?: boolean;
  /** Lot ADM14 : compteur gris des nouveautés depuis la dernière visite de la page. */
  news?: AdminNewsKey;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

// Lot ADM14 : une seule pastille rouge, sur la vue d'ensemble, égale au nombre
// de choses à faire ; compteur gris des nouveautés sur Annonces et Entraide ;
// « Chaque semaine » pour les écrans qu'on lit sans file d'attente.
// Lot OUT1 (23/12/2026) : tout le reste tient dans la page /admin/outils
// (src/lib/admin/toolsCatalog.ts), une seule entrée, allumée sur chaque page d'outil.
const adminNavGroups: NavGroup[] = [
  {
    label: "AU QUOTIDIEN",
    items: [
      { to: "/admin", icon: LayoutDashboard, label: "Vue d'ensemble", end: true, workList: true },
      // Annonces et Entraide : les annonces du site, lues chaque jour (Jérémie, 09/11/2026).
      { to: "/admin/listings", icon: Megaphone, label: "Annonces", news: "listings" },
      // Lot OUT1 : l'outil le plus ouvert (12 fois en 30 jours) passe au quotidien.
      { to: "/admin/sits-management", icon: CalendarCheck, label: "Gardes" },
      { to: "/admin/small-missions", icon: Handshake, label: "Entraide & sorties", news: "entraide" },
      { to: "/admin/users", icon: Users, label: "Utilisateurs" },
      // Lot ADM20 : ouverts presque chaque jour (25 et 15 vues en 14 jours, audit du 11/11/2026).
      { to: "/admin/contact-messages", icon: Mail, label: "Messages contact" },
      { to: "/admin/errors", icon: Bug, label: "Erreurs" },
    ],
  },
  {
    label: "CHAQUE SEMAINE",
    items: [
      { to: "/admin/traffic", icon: BarChart3, label: "Trafic" },
      { to: "/admin/alma", icon: Sparkles, label: "Alma" },
      // Lot ENQ4 : résultats de l'enquête des premiers membres, jusqu'à leur publication.
      { to: "/admin/enquete", icon: ClipboardList, label: "Enquête" },
      { to: TOOLS_PATH, icon: Wrench, label: "Outils" },
    ],
  },
];

/** Entrée allumée : la sienne, et « Outils » sur chaque page d'outil. */
export const navItemActive = (item: NavItem, isActive: boolean, pathname: string): boolean =>
  isActive || (item.to === TOOLS_PATH && isToolPath(pathname));

const STORAGE_KEY = "admin.sidebar.collapsed";

/** Pastille de l'entrée : celle de la liste de travail, sinon rien. */
export function navItemBadge(item: NavItem, workBadge: string | null): string | null {
  return item.workList ? workBadge : null;
}

/** Compteur gris de l'entrée : nouveautés depuis la dernière visite, sinon rien. */
export function navItemNews(item: NavItem, news: Partial<AdminNews>): { text: string; label: string } | null {
  if (!item.news) return null;
  const n = news[item.news];
  const text = newsText(n);
  return text && n ? { text, label: newsLabel(item.news, n) } : null;
}

export const AdminSidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { model, error } = useWorkList();
  const workBadge = workListBadgeText(model, !!error);
  const news = useAdminNews();
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEY) === "1";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
    }
  }, [collapsed]);

  const renderItem = (item: NavItem) => {
    const badge = navItemBadge(item, workBadge);
    const fresh = navItemNews(item, news);
    const badgeLabel = badge ? workListBadgeLabel(badge) : fresh?.label;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            collapsed && "justify-center",
            navItemActive(item, isActive, location.pathname)
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          )
        }
        aria-label={collapsed ? `${item.label}${badgeLabel ? `, ${badgeLabel}` : ""}` : undefined}
      >
        <span className="relative shrink-0">
          <item.icon className="h-4 w-4" />
          {collapsed && badge && (
            <AdminBadgePill compact text={badge} label={badgeLabel} className="absolute -top-1.5 -right-2" />
          )}
          {collapsed && fresh && (
            <AdminNewsPill compact text={fresh.text} label={fresh.label} className="absolute -top-1.5 -right-2" />
          )}
        </span>
        {!collapsed && (
          <>
            <span className="truncate flex-1">{item.label}</span>
            {badge && <AdminBadgePill text={badge} label={badgeLabel} className="ml-auto" />}
            {fresh && <AdminNewsPill text={fresh.text} label={fresh.label} className="ml-auto" />}
          </>
        )}
      </NavLink>
    );
  };

  const renderGroup = (group: NavGroup, gi: number) => (
    <div key={group.label} className={cn(gi > 0 && "mt-3")}>
      {!collapsed && (
        <p className="px-3 py-1.5 text-[10px] font-semibold tracking-widest text-muted-foreground/60 uppercase">
          {group.label}
        </p>
      )}
      {collapsed && gi > 0 && <div className="my-2 border-t border-border/60" />}
      <div className="space-y-0.5">{group.items.map(renderItem)}</div>
    </div>
  );

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r border-border bg-card h-screen sticky top-0 transition-[width] duration-200",
        collapsed ? "w-16" : "w-64"
      )}
      aria-label="Navigation administration"
    >
      <div className={cn("flex items-center gap-2 p-4 pb-3", collapsed ? "justify-center" : "justify-between")}>
        {!collapsed && (
          <p className="font-heading text-lg font-bold tracking-tight text-foreground truncate">
            Guardiens <span className="text-muted-foreground font-normal text-sm">Admin</span>
          </p>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          aria-label={collapsed ? "Déplier la navigation" : "Replier la navigation"}
          title={collapsed ? "Déplier" : "Replier"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 px-2 overflow-y-auto" aria-label="Sections d'administration">
        {adminNavGroups.map(renderGroup)}
      </nav>

      <div className="p-2 border-t border-border space-y-1">
        <button
          onClick={() => navigate("/dashboard")}
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors w-full",
            collapsed && "justify-center"
          )}
          title={collapsed ? "Retour à l'app" : undefined}
          aria-label="Retour à l'app"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Retour à l'app</span>}
        </button>
        <button
          onClick={logout}
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors w-full",
            collapsed && "justify-center"
          )}
          title={collapsed ? "Déconnexion" : undefined}
          aria-label="Déconnexion"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
};

// Export groups for mobile layout
export const adminNavGroups_export = adminNavGroups;
