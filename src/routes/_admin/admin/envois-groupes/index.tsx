import { createFileRoute } from "@tanstack/react-router";
import { AdminMassEmails } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/envois-groupes/")({
  component: AdminMassEmails,
});
