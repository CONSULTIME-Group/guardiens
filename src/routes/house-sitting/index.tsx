import { createFileRoute } from "@tanstack/react-router";
import { HouseSittingHub, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/house-sitting/")({
  component: () => (
    <PublicShellRoute><HouseSittingHub /></PublicShellRoute>
  ),
});
