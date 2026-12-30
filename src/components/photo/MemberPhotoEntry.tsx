import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import type { MemberPhotoSurface } from "@/lib/memberPhotoUpload";
import PhotoPrint from "./PhotoPrint";
import { useMemberPhoto } from "./useMemberPhoto";

/** Pages où relire le compte tout de suite est sans effet sur une saisie. Ailleurs (annonce en cours d'écriture), on attend. */
const REFRESH_NOW = /^\/(dashboard|profile|owner-profile)(\/|$)/;

const HIT = "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

/**
 * Lot PHOTO7 : le petit tirage de l'espace membre (barre du téléphone, menu de l'ordinateur). Avec une photo,
 * il ouvre le profil. Sans photo, il ouvre directement le choix de l'image. Relire le compte recharge les
 * formulaires qui en dépendent : hors accueil et profil, la relecture attend le changement de page.
 */
export default function MemberPhotoEntry({ width, surface }: { width: number; surface: Extract<MemberPhotoSurface, "top_bar" | "side_menu"> }) {
  const { user, activeRole, refreshProfile } = useAuth();
  const { pathname } = useLocation();
  const [saved, setSaved] = useState<string | null>(null);
  const waiting = useRef(false);
  const now = REFRESH_NOW.test(pathname);
  const photo = useMemberPhoto(surface, {
    keepAccount: !now,
    onSaved: (url) => { if (!now) { waiting.current = true; setSaved(url); } },
  });
  useEffect(() => () => {
    if (!waiting.current) return;
    waiting.current = false;
    void refreshProfile().then(() => setSaved(null));
  }, [pathname, refreshProfile]);
  if (!user) return null;
  const role = user.role === "both" ? activeRole : user.role;
  const url = saved ?? user.avatarUrl;
  return (
    <span className="inline-flex shrink-0" data-testid={`member-photo-${surface}`}>
      {url ? (
        <Link to={role === "owner" ? "/owner-profile" : "/profile"} aria-label="Mon profil" className={HIT}><PhotoPrint url={url} width={width} className={surface === "top_bar" ? "rotate-3" : undefined} /></Link>
      ) : (
        <button type="button" onClick={photo.pick} disabled={photo.preparing} aria-label="Ajouter ma photo" className={HIT}><PhotoPrint width={width} className={surface === "top_bar" ? "rotate-3" : undefined} /></button>
      )}
      {photo.node}
    </span>
  );
}
