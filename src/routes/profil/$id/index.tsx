import { createFileRoute } from "@tanstack/react-router";
import { RedirectProfil } from "@/app/route-kit";

export const Route = createFileRoute("/profil/$id/")({
  component: RedirectProfil,
});
