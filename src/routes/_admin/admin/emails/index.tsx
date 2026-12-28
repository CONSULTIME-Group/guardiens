import { createFileRoute } from "@tanstack/react-router";
import { AdminEmailsHome } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/emails/")({
  component: AdminEmailsHome,
});
