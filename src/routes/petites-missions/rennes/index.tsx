import { createFileRoute } from "@tanstack/react-router";
import { MissionsCityPage } from "@/app/route-kit";

export const Route = createFileRoute("/petites-missions/rennes/")({
  component: () => (
    <MissionsCityPage citySlug="rennes" />
  ),
});
