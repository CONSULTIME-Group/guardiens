import { createFileRoute } from "@tanstack/react-router";
import { SitStory } from "@/app/route-kit";

export const Route = createFileRoute("/_member/sits/$id/raconter/")({
  component: SitStory,
});
