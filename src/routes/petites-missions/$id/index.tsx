import { createFileRoute } from "@tanstack/react-router";
import { SmallMissionDetail } from "@/app/route-kit";

export const Route = createFileRoute("/petites-missions/$id/")({
  component: SmallMissionDetail,
});
