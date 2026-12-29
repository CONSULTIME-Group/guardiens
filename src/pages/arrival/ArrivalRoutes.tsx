/** Lot 1 : un seul point d'entrée à la demande pour /bienvenue et /arrivee/*,
 * chaque écran chargé à son tour (aucune liste de dépendances dans l'entrée). */
import { Suspense, type ComponentType, type ReactNode } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useLocation } from "@/lib/router-compat";

const S = () => import("./ArriveeVous");
// Lot ACC1 : le nouvel accueil. Les adresses communes aux deux parcours passent par un aiguillage (interrupteur arrival_v3).
const Parcours = lazy(() => import("@/pages/accueil/Parcours"));
const Garde = lazy(() => import("@/pages/accueil/Garde"));
const Aiguillage = () => import("@/pages/accueil/Aiguillage");
const SCREENS = {
  "/bienvenue": lazy(() => Aiguillage().then((m) => ({ default: m.BienvenueSelon }))),
  "/arrivee/vous": lazy(S),
  "/arrivee/depart": lazy(() => import("./ArriveeDepart")),
  "/arrivee/affinites": lazy(() => Aiguillage().then((m) => ({ default: m.AffinitesSelon }))),
  "/arrivee/partir": lazy(() => import("@/pages/accueil/Partir")),
  "/arrivee/ce-que-vous-dites": lazy(() => import("@/pages/accueil/MesReponses")),
  "/arrivee/aussi": lazy(() => import("./ArriveeAussi")),
  "/arrivee/garder": lazy(() => S().then((m) => ({ default: m.G2 }))),
  "/arrivee/vous-connaitre": lazy(() => S().then((m) => ({ default: m.G3 }))),
  "/arrivee/savoir-faire": lazy(() => S().then((m) => ({ default: m.G4 }))),
  "/arrivee/application": lazy(() => S().then((m) => ({ default: m.N1 }))),
  "/arrivee/premier-pas": lazy(() => S().then((m) => ({ default: m.G5 }))),
  "/arrivee/entraide": lazy(() => S().then((m) => ({ default: m.E1 }))),
  "*": lazy(() => import("@/pages/NotFound")),
} as const;

/** `g` : garde d'authentification de App.tsx (ProtectedRoute), passée en prop pour alléger l'entrée. */
const ArrivalRoutes = ({ g: Guard }: { g: ComponentType<{ children: ReactNode }> }) => {
  const { pathname } = useLocation();
  const key = pathname.replace(/\/+$/, "") as keyof typeof SCREENS;
  const Screen = key.startsWith("/arrivee/accueil/") ? Parcours : key.startsWith("/arrivee/garde/") ? Garde : SCREENS[key] ?? SCREENS["*"];
  return <Guard><Suspense fallback={null}><Screen /></Suspense></Guard>;
};

export default ArrivalRoutes;
