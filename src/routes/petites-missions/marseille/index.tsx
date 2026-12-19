import { createFileRoute } from "@tanstack/react-router";
import { MissionsCityPage } from "@/app/route-kit";

export const Route = createFileRoute("/petites-missions/marseille/")({
  component: () => (
    <MissionsCityPage citySlug="marseille" />
  ),
});
