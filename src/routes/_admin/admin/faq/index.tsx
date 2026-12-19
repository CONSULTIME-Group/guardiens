import { createFileRoute } from "@tanstack/react-router";
import { AdminFAQ } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/faq/")({
  component: AdminFAQ,
});
