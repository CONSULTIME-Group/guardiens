import { createFileRoute } from "@tanstack/react-router";
import { DevOnly, PreviewMissionCards } from "@/app/route-kit";

export const Route = createFileRoute("/dev/preview/mission-cards/")({
  component: () => (
    <DevOnly><PreviewMissionCards /></DevOnly>
  ),
});
