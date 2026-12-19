import { createFileRoute } from "@tanstack/react-router";
import { AdminMutualAidPilot } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/pilotage-entraide/")({
  component: AdminMutualAidPilot,
});
