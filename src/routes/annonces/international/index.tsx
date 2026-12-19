import { createFileRoute } from "@tanstack/react-router";
import { InternationalListings, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/annonces/international/")({
  component: () => (
    <PublicShellRoute><InternationalListings /></PublicShellRoute>
  ),
});
