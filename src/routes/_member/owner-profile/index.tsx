import { createFileRoute } from "@tanstack/react-router";
import { OwnerProfile } from "@/app/route-kit";

export const Route = createFileRoute("/_member/owner-profile/")({
  component: OwnerProfile,
});
