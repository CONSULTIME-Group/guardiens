import { createFileRoute } from "@tanstack/react-router";
import { AdminHeroWeights } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/hero-weights/")({
  component: AdminHeroWeights,
});
