import { createFileRoute } from "@tanstack/react-router";
import { Profile } from "@/app/route-kit";

export const Route = createFileRoute("/_member/profile/")({
  component: Profile,
});
