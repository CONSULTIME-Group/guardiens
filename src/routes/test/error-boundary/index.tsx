import { createFileRoute } from "@tanstack/react-router";
import { DevOnly, TestErrorBoundary } from "@/app/route-kit";

export const Route = createFileRoute("/test/error-boundary/")({
  component: () => (
    <DevOnly><TestErrorBoundary /></DevOnly>
  ),
});
