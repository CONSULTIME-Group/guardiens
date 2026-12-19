import { createFileRoute } from "@tanstack/react-router";
import { PublicSitDetail } from "@/app/route-kit";

export const Route = createFileRoute("/annonces/$id/")({
  component: PublicSitDetail,
});
