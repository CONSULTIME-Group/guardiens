import { createFileRoute } from "@tanstack/react-router";
import { AdminExperienceVerification } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/experiences/")({
  component: AdminExperienceVerification,
});
