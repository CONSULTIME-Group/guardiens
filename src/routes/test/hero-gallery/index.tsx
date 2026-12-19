import { createFileRoute } from "@tanstack/react-router";
import { DevOnly, TestHeroGallery } from "@/app/route-kit";

export const Route = createFileRoute("/test/hero-gallery/")({
  component: () => (
    <DevOnly><TestHeroGallery /></DevOnly>
  ),
});
