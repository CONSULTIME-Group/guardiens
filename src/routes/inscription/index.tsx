import { createFileRoute } from "@tanstack/react-router";
import { PublicOnlyRoute, Register } from "@/app/route-kit";

export const Route = createFileRoute("/inscription/")({
  component: () => (
    <PublicOnlyRoute accueil><Register /></PublicOnlyRoute>
  ),
});
