import { createFileRoute } from "@tanstack/react-router";
import { MentionsLegales } from "@/app/route-kit";

export const Route = createFileRoute("/mentions-legales/")({
  component: MentionsLegales,
});
