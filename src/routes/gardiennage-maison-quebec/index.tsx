import { createFileRoute } from "@tanstack/react-router";
import { GardiennageQuebec, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/gardiennage-maison-quebec/")({
  component: () => (
    <PublicShellRoute><GardiennageQuebec /></PublicShellRoute>
  ),
});
