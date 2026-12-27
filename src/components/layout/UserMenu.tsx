import { useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/useAdmin";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { formatFirstName } from "@/lib/formatFirstName";
import { buildUserMenuEntries } from "@/lib/userMenuModel";

interface UserMenuProps {
  /** Variante compacte pour la top bar mobile. */
  compact?: boolean;
  className?: string;
  /** Lot NAV1 : carte du menu de l'ordinateur, le prénom ouvre le compte. */
  card?: boolean;
  onSelectEntry?: (key: string) => void;
  onBecomeSitter?: () => void;
}

/**
 * Avatar de l'utilisateur connecté, point d'entrée vers tout ce qui le
 * concerne : identité, réglages, abonnement, aide. Ce menu ne porte jamais
 * de pastille de notification (voir userMenuModel.ts). Il est monté tel
 * quel sur desktop (barre latérale) et sur mobile (barre du haut).
 */
const UserMenu = ({ compact = false, className, card = false, onSelectEntry, onBecomeSitter }: UserMenuProps) => {
  const { user, activeRole, logout } = useAuth();
  const { isAdmin } = useAdmin();
  const keys = useKeysEnabled();
  const navigate = useNavigate();

  if (!user) return null;

  const effectiveRole = user.role === "both" ? activeRole : user.role;
  const isOwnerView = effectiveRole === "owner";
  const initial = (user.firstName?.charAt(0) || "?").toUpperCase();
  const displayName = user.firstName || "Mon compte";

  const entries = buildUserMenuEntries({
    profileTo: isOwnerView ? "/owner-profile" : "/profile",
    publicTo: isOwnerView ? `/gardiens/${user.id}?tab=proprio` : `/gardiens/${user.id}`,
    isSitterView: effectiveRole === "sitter",
    isAdmin,
    // Dans la carte, le centre de récompenses est déjà un lien du menu.
    keysEnabled: keys.enabled && !card,
    singleRole: card && user.role !== "both" ? (user.role as "owner" | "sitter") : undefined,
  });

  return (
    // modal={false} : un menu modal verrouille le défilement du body, et ses
    // entrées naviguent vers des routes hors coquille applicative, ce qui le
    // démonte pendant qu'il est ouvert et laisse le verrou en place.
    <DropdownMenu modal={false}>

      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Mon compte et mon profil"
          className={cn(
            "shrink-0 inline-flex items-center justify-center rounded-full transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 min-h-11 min-w-11",
            card && "w-full justify-start gap-3 rounded-2xl border border-[#EADFCD] bg-[#FBF6EC] px-3 py-2 text-left hover:bg-[#F7EFE0] dark:border-border dark:bg-muted",
            className,
          )}
        >
          <Avatar className={cn("border border-border", compact ? "h-8 w-8" : card ? "h-10 w-10" : "h-9 w-9")}>
            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
            <AvatarFallback className="text-xs font-semibold bg-muted">
              {initial}
            </AvatarFallback>
          </Avatar>
          {card && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold leading-tight text-foreground" data-testid="sidebar-identity-name">
                  {formatFirstName(user.firstName) || "Mon compte"}
                </span>
                <span className="block text-sm leading-tight text-muted-foreground">Profil et réglages</span>
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align={card ? "start" : "end"} className={card ? "w-[232px]" : "w-56"}>
        {!card && (
          <>
            <div className="px-2 py-1.5 text-xs text-muted-foreground truncate">{displayName}</div>
            <DropdownMenuSeparator />
          </>
        )}
        {entries.map((entry, index) =>
          entry === "separator" ? (
            <DropdownMenuSeparator key={`sep-${index}`} />
          ) : (
            <DropdownMenuItem
              key={entry.key}
              onSelect={() => {
                onSelectEntry?.(`compte:${entry.key}`);
                if (entry.action === "logout") {
                  void Promise.resolve(logout()).catch(() => {});
                } else if (entry.action === "become_sitter") {
                  onBecomeSitter?.();
                } else if (entry.to) {
                  // Navigation différée d'un tour : le menu doit finir de se
                  // fermer avant le changement de route.
                  const to = entry.to;
                  requestAnimationFrame(() => navigate(to));
                }
              }}

              className={cn(card ? "gap-2 min-h-10" : "gap-2 min-h-11", entry.danger && "text-destructive focus:text-destructive")}
            >
              <entry.icon className="h-4 w-4" aria-hidden="true" />
              {entry.label}
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;
