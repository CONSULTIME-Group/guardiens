import { createFileRoute } from "@tanstack/react-router";
import { About } from "@/app/route-kit";

export const Route = createFileRoute("/a-propos/")({
  component: About,
});
