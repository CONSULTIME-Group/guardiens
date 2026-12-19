import { createFileRoute } from "@tanstack/react-router";
import { EmailPreferences } from "@/app/route-kit";

export const Route = createFileRoute("/email-preferences/")({
  component: EmailPreferences,
});
