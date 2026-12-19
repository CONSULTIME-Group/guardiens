import { createFileRoute } from "@tanstack/react-router";
import { AdminMassEmailsStats } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/envois-groupes/stats/")({
  component: AdminMassEmailsStats,
});
