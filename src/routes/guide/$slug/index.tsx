import { createFileRoute } from "@tanstack/react-router";
import { NavigateGuideSlug } from "@/app/route-kit";

export const Route = createFileRoute("/guide/$slug/")({
  component: NavigateGuideSlug,
});
