import { createFileRoute } from "@tanstack/react-router";
import { AssociationsListing, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/associations/")({
  component: () => (
    <PublicShellRoute><AssociationsListing /></PublicShellRoute>
  ),
});
