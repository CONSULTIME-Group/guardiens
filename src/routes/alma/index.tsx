import { createFileRoute } from "@tanstack/react-router";
import { AlmaEvolution, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/alma/")({
  component: () => (
    <PublicShellRoute><AlmaEvolution /></PublicShellRoute>
  ),
});
