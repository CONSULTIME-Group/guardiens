import { createFileRoute } from "@tanstack/react-router";
import { DevOnly, PreviewCockpits } from "@/app/route-kit";

export const Route = createFileRoute("/dev/preview/cockpits/")({
  component: () => (
    <DevOnly><PreviewCockpits /></DevOnly>
  ),
});
