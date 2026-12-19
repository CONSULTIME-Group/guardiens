import { createFileRoute } from "@tanstack/react-router";
import { DevOnly, TestHeroDistribution } from "@/app/route-kit";

export const Route = createFileRoute("/test/hero-distribution/")({
  component: () => (
    <DevOnly><TestHeroDistribution /></DevOnly>
  ),
});
