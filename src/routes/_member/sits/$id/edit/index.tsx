import { createFileRoute } from "@tanstack/react-router";
import { EditSit } from "@/app/route-kit";

export const Route = createFileRoute("/_member/sits/$id/edit/")({
  component: EditSit,
});
