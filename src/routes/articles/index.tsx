import { createFileRoute } from "@tanstack/react-router";
import { RedirectActualitesIndex } from "@/app/route-kit";

export const Route = createFileRoute("/articles/")({
  component: RedirectActualitesIndex,
});
