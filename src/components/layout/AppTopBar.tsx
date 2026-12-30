import { Suspense, useLayoutEffect, useRef, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { Link } from "@/lib/router-compat";
import { BackButton } from "./BackButton";
import BrandWordmark from "./BrandWordmark";
import UserMenu from "./LazyUserMenu";

import { MemberTopBarSeason } from "@/components/season/HeroSnow";
import { isLookOn } from "@/lib/lookPreview";
import AlmaEntry from "@/components/ai/alma/LazyAlmaEntry";
const NotificationBell = lazy(() => import("./NotificationBell"));
const MemberPhotoEntry = lazy(() => import("@/components/photo/MemberPhotoEntry"));
const MessageBell = lazy(() => import("./MessageBell"));
const KeysIdentityBits = lazy(() => import("@/components/keys/Carnet").then((m) => ({ default: m.KeysIdentityBits })));

/**
 * Top bar applicative mobile, en tête unique d'un utilisateur connecté.
 *
 * Extraite d'AppLayout pour pouvoir être montée aussi sur les routes servies
 * par la coquille publique (annonces, tarifs, contact, landing), afin qu'un
 * connecté sous 768 px ne rencontre jamais deux grammaires de navigation.
 *
 * `standalone` : le composant est monté hors AppLayout, il expose alors aussi
 * la hauteur sous `--public-header-h`, variable à laquelle les barres
 * collantes des pages publiques s'accrochent.
 */
export const AppTopBar = ({ standalone = false }: { standalone?: boolean }) => {
  const [mobileHeader, setMobileHeader] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 767.98px)").matches
      : false,
  );
  const topBarRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 767.98px)");
    const update = () => setMobileHeader(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const el = topBarRef.current;
    if (!el || typeof window === "undefined") return;
    const apply = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--app-topbar-h", `${h}px`);
      if (standalone) {
        document.documentElement.style.setProperty("--public-header-h", `${h}px`);
      }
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
      document.documentElement.style.removeProperty("--app-topbar-h");
      if (standalone) document.documentElement.style.removeProperty("--public-header-h");
    };
  }, [standalone]);

  // Lot LIS3 : avec l'allure « pinceau », deux étages seulement : au téléphone, le logo et la cloche ;
  // Messages passe dans la barre du bas, le compte et le profil dans le menu.
  const lookPhone = mobileHeader && isLookOn();

  return (
    <div
      ref={topBarRef}
      className="md:hidden sticky top-0 z-40 flex items-center justify-between gap-2 px-3 py-2 bg-background/95 backdrop-blur border-b border-border"
    >
      {/* Lot SAIS3 : habillage de saison de la barre, sous son contenu. */}
      <MemberTopBarSeason />
      <div className="relative flex items-center gap-1 min-w-0">
        <BackButton inline />
        <Link
          to="/"
          aria-label="Guardiens, accueil"
          className="font-heading text-lg font-bold tracking-tight shrink-0 whitespace-nowrap"
        >
          <BrandWordmark
            heightClass="h-8"
            text={<><span className="text-primary">g</span><span className="text-foreground">uardiens</span></>}
          />
        </Link>
      </div>
      <div className="relative flex items-center gap-1 min-[360px]:gap-2 shrink-0">
        {mobileHeader && (
          <>
            {/* Lot ALM14 : Alma, toujours à la même place. */}
            <AlmaEntry origin="header" standalone={standalone} />
            {!lookPhone && (
              <Suspense fallback={<div className="w-11 h-11" aria-hidden />}>
                <MessageBell />
              </Suspense>
            )}
            <Suspense fallback={<div className="w-11 h-11" aria-hidden />}>
              <NotificationBell />
            </Suspense>
          </>
        )}
        {/* Lot PHOTO7 : au téléphone, la photo du membre revient à côté de la cloche. */}
        {lookPhone && (
          <Suspense fallback={<div className="h-11 w-11" aria-hidden />}>
            <MemberPhotoEntry width={29} surface="top_bar" />
          </Suspense>
        )}
        {/* Lot CLE9b : la clé du grade se pose sur l'avatar (la pastille serrait le logo). */}
        {!lookPhone && (
        <span className="relative shrink-0">
          <UserMenu compact />
          {mobileHeader && (
            <Suspense fallback={null}>
              <KeysIdentityBits part="badge" />
            </Suspense>
          )}
        </span>
        )}
      </div>
    </div>
  );
};

export default AppTopBar;
