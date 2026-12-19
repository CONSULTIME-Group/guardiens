import { createFileRoute } from "@tanstack/react-router";
import { SitProposal } from "@/app/route-kit";

export const Route = createFileRoute("/_member/propositions/$id/")({
  component: SitProposal,
});
