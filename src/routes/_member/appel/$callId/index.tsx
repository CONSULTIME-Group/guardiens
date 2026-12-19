import { createFileRoute } from "@tanstack/react-router";
import { VideoCall } from "@/app/route-kit";

export const Route = createFileRoute("/_member/appel/$callId/")({
  component: VideoCall,
});
