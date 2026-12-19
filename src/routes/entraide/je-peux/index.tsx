import { createFileRoute } from "@tanstack/react-router";
import { MissionQuickCanHelp } from "@/app/route-kit";

export const Route = createFileRoute("/entraide/je-peux/")({
  component: MissionQuickCanHelp,
});
