import { createFileRoute } from "@tanstack/react-router";
import { Observatoire, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/observatoire-garde-animaux/")({
  component: () => (
    <PublicShellRoute><Observatoire /></PublicShellRoute>
  ),
});
