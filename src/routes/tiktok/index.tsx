import { createFileRoute } from "@tanstack/react-router";
import { ShortLinkRedirect } from "@/app/route-kit";

export const Route = createFileRoute("/tiktok/")({
  component: () => (
    <ShortLinkRedirect slug="tiktok" />
  ),
});
