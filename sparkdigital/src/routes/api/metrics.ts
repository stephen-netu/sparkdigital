import { createFileRoute } from "@tanstack/react-router";
import { sampleMetrics } from "~/config/site";

export const Route = createFileRoute("/api/metrics")({
  server: {
    handlers: {
      GET: async () => {
        return new Response(JSON.stringify({ items: sampleMetrics }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
