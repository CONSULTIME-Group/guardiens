import { createFileRoute } from "@tanstack/react-router";
import { OnboardingAffinity, ProtectedRoute } from "@/app/route-kit";

export const Route = createFileRoute("/onboarding/affinity/")({
  component: () => (
    <ProtectedRoute><OnboardingAffinity /></ProtectedRoute>
  ),
});
