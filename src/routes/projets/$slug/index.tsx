import { createFileRoute } from "@tanstack/react-router";
import { ProjetDetail, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/projets/$slug/")({
  component: () => (
    <PublicShellRoute><ProjetDetail /></PublicShellRoute>
  ),
});
