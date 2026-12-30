import { createFileRoute } from "@tanstack/react-router";
import { AlmaPage, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/alma/")({
  component: () => (
    <PublicShellRoute><AlmaPage /></PublicShellRoute>
  ),
});
