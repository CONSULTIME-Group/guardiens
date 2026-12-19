import { createFileRoute } from "@tanstack/react-router";
import { ApplicationQuickAction } from "@/app/route-kit";

export const Route = createFileRoute("/candidature/reponse/")({
  component: ApplicationQuickAction,
});
