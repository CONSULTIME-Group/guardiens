import { createFileRoute } from "@tanstack/react-router";
import { AdminVerifications } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/verifications/")({
  component: AdminVerifications,
});
