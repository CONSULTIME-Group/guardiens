import { createFileRoute } from "@tanstack/react-router";
import { AdminMessages } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/messages/")({
  component: AdminMessages,
});
