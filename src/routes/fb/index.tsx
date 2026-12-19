import { createFileRoute } from "@tanstack/react-router";
import { ShortLinkRedirect } from "@/app/route-kit";

export const Route = createFileRoute("/fb/")({
  component: () => (
    <ShortLinkRedirect slug="fb" />
  ),
});
