import { createFileRoute } from "@tanstack/react-router";
import { ParrainageRoute } from "@/app/route-kit";

export const Route = createFileRoute("/parrainage/")({
  component: () => (
    <ParrainageRoute />
  ),
});
