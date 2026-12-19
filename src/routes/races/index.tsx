import { createFileRoute } from "@tanstack/react-router";
import { BreedsListing, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/races/")({
  component: () => (
    <PublicShellRoute><BreedsListing /></PublicShellRoute>
  ),
});
