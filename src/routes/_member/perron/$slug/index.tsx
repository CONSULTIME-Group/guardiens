import { createFileRoute } from "@tanstack/react-router";
import { PerronRoom } from "@/app/route-kit";

export const Route = createFileRoute("/_member/perron/$slug/")({
  component: PerronRoom,
});
