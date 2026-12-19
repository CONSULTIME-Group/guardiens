import { createFileRoute } from "@tanstack/react-router";
import { AdminTraffic } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/traffic/")({
  component: AdminTraffic,
});
