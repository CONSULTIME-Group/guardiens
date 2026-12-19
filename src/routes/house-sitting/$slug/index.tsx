import { createFileRoute } from "@tanstack/react-router";
import { CityPage, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/house-sitting/$slug/")({
  component: () => (
    <PublicShellRoute><CityPage /></PublicShellRoute>
  ),
});
