import { createFileRoute } from "@tanstack/react-router";
import { TestAccordLazy } from "@/app/route-kit";

export const Route = createFileRoute("/test-accord/")({
  component: () => (
    <div className="p-6 bg-background min-h-screen"><TestAccordLazy /></div>
  ),
});
