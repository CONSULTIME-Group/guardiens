import { createFileRoute } from "@tanstack/react-router";
import { Pricing } from "@/app/route-kit";

export const Route = createFileRoute("/tarifs/")({
  component: Pricing,
});
