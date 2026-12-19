import { createFileRoute } from "@tanstack/react-router";
import { AdminSubscriptions } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/subscriptions/")({
  component: AdminSubscriptions,
});
