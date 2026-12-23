import { createFileRoute } from "@tanstack/react-router";
import { AdminMemberChecks } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/controles/")({
  component: AdminMemberChecks,
});
