import { createFileRoute } from "@tanstack/react-router";
import { AssociationsAlertes, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/associations/alertes/")({
  component: () => (
    <PublicShellRoute><AssociationsAlertes /></PublicShellRoute>
  ),
});
