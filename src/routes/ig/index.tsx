import { createFileRoute } from "@tanstack/react-router";
import { ShortLinkRedirect } from "@/app/route-kit";

export const Route = createFileRoute("/ig/")({
  component: () => (
    <ShortLinkRedirect slug="ig" />
  ),
});
