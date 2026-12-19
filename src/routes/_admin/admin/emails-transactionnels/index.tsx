import { createFileRoute } from "@tanstack/react-router";
import { AdminEmails } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/emails-transactionnels/")({
  component: AdminEmails,
});
