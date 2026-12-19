import { createFileRoute } from "@tanstack/react-router";
import { PlancheBadges } from "@/app/route-kit";

export const Route = createFileRoute("/planche-badges/")({
  component: PlancheBadges,
});
