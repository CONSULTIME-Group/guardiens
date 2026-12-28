import { createFileRoute } from "@tanstack/react-router";
import { DraftReply } from "@/app/route-kit";

export const Route = createFileRoute("/brouillon/reponse/")({
  component: DraftReply,
});
