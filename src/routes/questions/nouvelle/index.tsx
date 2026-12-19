import { createFileRoute } from "@tanstack/react-router";
import { RedirectAskQuestion } from "@/app/route-kit";

export const Route = createFileRoute("/questions/nouvelle/")({
  component: RedirectAskQuestion,
});
