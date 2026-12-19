import { createFileRoute } from "@tanstack/react-router";
import { MissionsCityPage } from "@/app/route-kit";

export const Route = createFileRoute("/petites-missions/toulouse/")({
  component: () => (
    <MissionsCityPage citySlug="toulouse" />
  ),
});
