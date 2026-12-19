import { createFileRoute } from "@tanstack/react-router";
import { DevOnly, PreviewOngoingSitHero } from "@/app/route-kit";

export const Route = createFileRoute("/dev/preview/ongoing-sit-hero/")({
  component: () => (
    <DevOnly><PreviewOngoingSitHero /></DevOnly>
  ),
});
