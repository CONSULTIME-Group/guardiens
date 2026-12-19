import { createFileRoute } from "@tanstack/react-router";
import { RedirectProprietaire } from "@/app/route-kit";

export const Route = createFileRoute("/proprietaires/$id/")({
  component: RedirectProprietaire,
});
