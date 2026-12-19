import { createFileRoute } from "@tanstack/react-router";
import { NavigateBlogSlug } from "@/app/route-kit";

export const Route = createFileRoute("/blog/$slug/")({
  component: NavigateBlogSlug,
});
