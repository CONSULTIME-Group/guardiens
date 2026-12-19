import { createFileRoute } from "@tanstack/react-router";
import { AuthorPage } from "@/app/route-kit";

export const Route = createFileRoute("/auteurs/$slug/")({
  component: AuthorPage,
});
