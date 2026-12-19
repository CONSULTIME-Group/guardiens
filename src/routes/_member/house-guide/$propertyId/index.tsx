import { createFileRoute } from "@tanstack/react-router";
import { HouseGuide } from "@/app/route-kit";

export const Route = createFileRoute("/_member/house-guide/$propertyId/")({
  component: HouseGuide,
});
