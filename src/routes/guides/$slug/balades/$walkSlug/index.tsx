import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, WalkDetail } from "@/app/route-kit";

export const Route = createFileRoute("/guides/$slug/balades/$walkSlug/")({
  component: () => (
    <PublicShellRoute><WalkDetail /></PublicShellRoute>
  ),
});
