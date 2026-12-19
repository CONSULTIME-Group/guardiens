import { createFileRoute } from "@tanstack/react-router";
import { PublicListings } from "@/app/route-kit";

export const Route = createFileRoute("/annonces/")({
  component: PublicListings,
});
