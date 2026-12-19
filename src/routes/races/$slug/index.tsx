import { createFileRoute } from "@tanstack/react-router";
import { BreedPage, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/races/$slug/")({
  component: () => (
    <PublicShellRoute><BreedPage /></PublicShellRoute>
  ),
});
