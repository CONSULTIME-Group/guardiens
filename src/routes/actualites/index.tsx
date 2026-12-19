import { createFileRoute } from "@tanstack/react-router";
import { News, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/actualites/")({
  component: () => (
    <PublicShellRoute><News /></PublicShellRoute>
  ),
});
