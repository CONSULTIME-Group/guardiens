import { createFileRoute } from "@tanstack/react-router";
import { AdminErrors } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/errors/")({
  component: AdminErrors,
});
