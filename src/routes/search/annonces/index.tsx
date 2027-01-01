import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SearchPage } from "@/app/route-kit";

/** Lot RCH17 : les annonces de garde dans l'espace membre, quel que soit l'espace ouvert. */
export const Route = createFileRoute("/search/annonces/")({
  component: () => (
    <PublicShellRoute><SearchPage listings /></PublicShellRoute>
  ),
});
