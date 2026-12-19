import { createFileRoute } from "@tanstack/react-router";
import { Favorites } from "@/app/route-kit";

export const Route = createFileRoute("/_member/favoris/")({
  component: Favorites,
});
