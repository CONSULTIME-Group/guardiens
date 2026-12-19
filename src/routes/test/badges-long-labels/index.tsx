import { createFileRoute } from "@tanstack/react-router";
import { DevOnly, TestBadgesLongLabels } from "@/app/route-kit";

export const Route = createFileRoute("/test/badges-long-labels/")({
  component: () => (
    <DevOnly><TestBadgesLongLabels /></DevOnly>
  ),
});
