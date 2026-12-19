import { createFileRoute } from "@tanstack/react-router";
import { AdminContactMessages } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/contact-messages/")({
  component: AdminContactMessages,
});
