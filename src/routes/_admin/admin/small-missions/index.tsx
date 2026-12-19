import { createFileRoute } from "@tanstack/react-router";
import { AdminSmallMissions } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/small-missions/")({
  component: AdminSmallMissions,
});
