import { createFileRoute } from "@tanstack/react-router";
import { GuideDetail, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/guides/$slug/")({
  component: () => (
    <PublicShellRoute><GuideDetail /></PublicShellRoute>
  ),
});
