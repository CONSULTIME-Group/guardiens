import { createFileRoute } from "@tanstack/react-router";
import { ProjetsListing, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/projets/")({
  component: () => (
    <PublicShellRoute><ProjetsListing /></PublicShellRoute>
  ),
});
