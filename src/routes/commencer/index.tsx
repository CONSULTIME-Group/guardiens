import { createFileRoute } from "@tanstack/react-router";
import { VisitorPrepPage } from "@/app/route-kit";

export const Route = createFileRoute("/commencer/")({
  component: VisitorPrepPage,
});
