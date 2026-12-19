import { createFileRoute } from "@tanstack/react-router";
import { AlmaTips, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/conseils/")({
  component: () => (
    <PublicShellRoute><AlmaTips /></PublicShellRoute>
  ),
});
