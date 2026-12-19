import { createFileRoute } from "@tanstack/react-router";
import { AssociationDetail, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/associations/$slug/")({
  component: () => (
    <PublicShellRoute><AssociationDetail /></PublicShellRoute>
  ),
});
