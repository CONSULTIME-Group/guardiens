import { createFileRoute } from "@tanstack/react-router";
import { AdminSkills } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/skills/")({
  component: AdminSkills,
});
