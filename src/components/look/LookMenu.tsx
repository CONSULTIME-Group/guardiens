import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Calendar, ChevronDown, ChevronRight, Handshake, KeyRound, User, Users, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/useAdmin";
import { useCarnet } from "@/components/keys/Carnet";
import { gradeTitle } from "@/lib/keysGrades";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { buildLookMenu, LOOK_MENU_TITLE, type LookMenuEntry } from "@/lib/lookMenu";
import { entryBadge, type NavBadgeValues } from "@/lib/navModel";

/**
 * Lot LIS3 : contenu du menu du téléphone avec l'allure « pinceau » (maquette « Navigation après · menu ouvert »).
 * Le seul choix du rôle, puis 6 entrées au plus ; « Mon profil », « À lire » et « Associations et projets »
 * se déplient sur leurs liens. Pied : « Donner mon avis » et « Accueil du site ».
 */
const ICONS: Record<LookMenuEntry["key"], typeof Calendar> = {
  annonces: Calendar,
  entraide: Handshake,
  recompenses: KeyRound,
  profil: User,
  lire: BookOpen,
  assos: Users,
};

interface Props {
  role: "owner" | "sitter";
  outingsOpen: boolean;
  rewardsOpen: boolean;
  badges: NavBadgeValues;
  onClose: () => void;
  onPickRole: (role: "owner" | "sitter") => void;
  onFeedback: () => void;
  onPremiumGate: (feature: string) => void;
}

export default function LookMenu({ role, outingsOpen, rewardsOpen, badges, onClose, onPickRole, onFeedback, onPremiumGate }: Props) {
  const { user, logout } = useAuth();
  const { isAdmin } = useAdmin();
  const { enabled: carnetOn, grade } = useCarnet();
  const navigate = useNavigate();
  const [open, setOpen] = useState<string | null>(null);
  if (!user) return null;

  const entries = buildLookMenu({ role, userId: user.id, outingsOpen, rewardsOpen, isAdmin });
  const gradeSub = carnetOn && grade ? gradeTitle(Math.max(1, Math.min(6, grade.level || 1)), grade.commune) : null;

  const go = (key: string) => {
    onClose();
    void trackEvent("look_menu_clicked", { metadata: { key } });
  };

  const roleBtn = (r: "owner" | "sitter", label: string) => (
    <button
      type="button"
      onClick={() => onPickRole(r)}
      aria-pressed={role === r}
      className={cn(
        "flex-1 rounded-[10px] text-[17px] min-h-[44px]",
        role === r ? "bg-foreground font-semibold text-background" : "text-foreground",
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-3" data-testid="look-menu">
      <div className="flex items-center justify-between">
        <h2 className="m-0 font-heading text-[24px] font-semibold">{LOOK_MENU_TITLE}</h2>
        <button type="button" onClick={onClose} aria-label="Fermer le menu" className="flex h-12 w-12 items-center justify-center text-muted-foreground">
          <X className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      <div className="flex rounded-[14px] border border-border bg-card p-1" role="group" aria-label="Espace" data-testid="look-menu-role">
        {roleBtn("owner", "Je fais garder")}
        {roleBtn("sitter", "Je garde")}
      </div>

      <ul className="m-0 list-none p-0">
        {entries.map((e) => {
          const Icon = ICONS[e.key];
          const badge = entryBadge({ to: e.to ?? "", icon: Icon, label: e.label, badgeKey: e.badgeKey }, badges);
          const sub = e.key === "recompenses" && gradeSub ? gradeSub : e.sub;
          const head = (
            <>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
                <span className="flex items-center gap-2 text-[18px] font-semibold text-foreground">
                  {e.label}
                  {badge > 0 && (
                    <span className="rounded-full bg-destructive px-[7px] text-[12px] leading-[20px] text-destructive-foreground">{badge > 99 ? "99+" : badge}</span>
                  )}
                </span>
                <span className="text-[14.5px] leading-snug text-muted-foreground">{sub}</span>
              </span>
            </>
          );
          const rowCls = "flex w-full items-center gap-3.5 min-h-[64px] py-1.5 text-foreground no-underline";
          if (!e.children) {
            return (
              <li key={e.key} className="border-b border-border">
                <Link to={e.to!} onClick={() => go(e.key)} className={rowCls} data-testid={`look-menu-${e.key}`}>
                  {head}
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            );
          }
          const isOpen = open === e.key;
          return (
            <li key={e.key} className="border-b border-border">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : e.key)}
                aria-expanded={isOpen}
                className={rowCls}
                data-testid={`look-menu-${e.key}`}
              >
                {head}
                <ChevronDown className={cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
              </button>
              {isOpen && (
                <ul className="m-0 mb-2 list-none pl-[58px] pr-1" data-testid={`look-menu-${e.key}-links`}>
                  {e.children.map((c) => (
                    <li key={c.label}>
                      {c.action === "logout" ? (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            void Promise.resolve(logout()).catch(() => {});
                            navigate("/");
                          }}
                          className="flex min-h-[44px] w-full items-center text-left text-[16px] text-destructive"
                        >
                          {c.label}
                        </button>
                      ) : c.premiumLock ? (
                        <button type="button" onClick={() => { onClose(); onPremiumGate(c.premiumLock!); }} className="flex min-h-[44px] w-full items-center text-left text-[16px]">
                          {c.label}
                        </button>
                      ) : (
                        <Link to={c.to!} onClick={() => go(`${e.key}:${c.label}`)} className="flex min-h-[44px] items-center gap-2 text-[16px] text-foreground no-underline">
                          {c.label}
                          {c.beta && <span className="rounded bg-warning/15 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-warning-foreground">Bêta</span>}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      <div className="flex items-center justify-between px-0.5 text-[15px]">
        <button type="button" onClick={() => { onClose(); onFeedback(); }} className="min-h-[44px] text-primary underline underline-offset-[3px]">
          Donner mon avis
        </button>
        <Link to="/" onClick={() => go("site")} className="flex min-h-[44px] items-center text-muted-foreground underline underline-offset-[3px]">
          Accueil du site
        </Link>
      </div>
    </div>
  );
}
