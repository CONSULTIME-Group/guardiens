import { createFileRoute } from "@tanstack/react-router";
import { GuidesListing, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/guides/")({
  component: () => (
    <PublicShellRoute><GuidesListing /></PublicShellRoute>
  ),
});
