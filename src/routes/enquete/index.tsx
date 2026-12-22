import { createFileRoute } from "@tanstack/react-router";
import { PublicSurveyPage } from "@/app/route-kit";

export const Route = createFileRoute("/enquete/")({
  component: PublicSurveyPage,
});
