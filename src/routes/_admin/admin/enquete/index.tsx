import { createFileRoute } from "@tanstack/react-router";
import { AdminSurvey } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/enquete/")({
  component: AdminSurvey,
});
