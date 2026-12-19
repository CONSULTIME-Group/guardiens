import { createFileRoute } from "@tanstack/react-router";
import { DemoSitDetail } from "@/app/route-kit";

export const Route = createFileRoute("/annonces/demo/$slug/")({
  component: DemoSitDetail,
});
