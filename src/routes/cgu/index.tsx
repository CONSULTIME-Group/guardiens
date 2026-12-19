import { createFileRoute } from "@tanstack/react-router";
import { Terms } from "@/app/route-kit";

export const Route = createFileRoute("/cgu/")({
  component: Terms,
});
