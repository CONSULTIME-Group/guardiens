import { createFileRoute } from "@tanstack/react-router";
import { MissionChooseHelper } from "@/app/route-kit";

export const Route = createFileRoute("/entraide/choisir/")({
  component: MissionChooseHelper,
});
