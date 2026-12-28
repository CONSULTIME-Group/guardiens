import { createFileRoute } from "@tanstack/react-router";
import { AdminTools } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/outils/")({
  component: AdminTools,
});
