import { createFileRoute } from "@tanstack/react-router";
import { DevOnly, TestEmptyStates } from "@/app/route-kit";

export const Route = createFileRoute("/test/empty-states/")({
  component: () => (
    <DevOnly><TestEmptyStates /></DevOnly>
  ),
});
