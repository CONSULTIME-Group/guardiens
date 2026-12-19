import { createFileRoute } from "@tanstack/react-router";
import { MySubscription } from "@/app/route-kit";

export const Route = createFileRoute("/_member/mon-abonnement/")({
  component: MySubscription,
});
