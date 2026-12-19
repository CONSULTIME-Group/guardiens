import { createFileRoute } from "@tanstack/react-router";
import { AdminNurturing } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/nurturing/")({
  component: AdminNurturing,
});
