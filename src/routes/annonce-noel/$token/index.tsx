import { createFileRoute } from "@tanstack/react-router";
import { AnnonceNoel } from "@/app/route-kit";

export const Route = createFileRoute("/annonce-noel/$token/")({
  component: AnnonceNoel,
});
