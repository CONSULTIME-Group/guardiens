import { createFileRoute } from "@tanstack/react-router";
import { Privacy } from "@/app/route-kit";

export const Route = createFileRoute("/confidentialite/")({
  component: Privacy,
});
