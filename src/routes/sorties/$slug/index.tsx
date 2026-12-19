import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SortieDetail } from "@/app/route-kit";

export const Route = createFileRoute("/sorties/$slug/")({
  component: () => (
    <PublicShellRoute><SortieDetail /></PublicShellRoute>
  ),
});
