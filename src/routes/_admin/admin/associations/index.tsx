import { createFileRoute } from "@tanstack/react-router";
import { AdminAssociations } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/associations/")({
  component: AdminAssociations,
});
