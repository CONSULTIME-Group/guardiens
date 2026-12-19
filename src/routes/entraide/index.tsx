import { createFileRoute } from "@tanstack/react-router";
import { RedirectEntraide } from "@/app/route-kit";

export const Route = createFileRoute("/entraide/")({
  component: RedirectEntraide,
});
