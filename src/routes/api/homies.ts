import { createFileRoute } from "@tanstack/react-router";
import { feedResponse } from "@/lib/gallery/feed";

export const Route = createFileRoute("/api/homies")({
  server: {
    handlers: {
      GET: async ({ request }) => feedResponse(request),
      OPTIONS: async ({ request }) => feedResponse(request),
    },
  },
});
