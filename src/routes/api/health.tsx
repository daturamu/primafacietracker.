import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/health")({
  component: () => null,
  loader: () => {
    return new Response(
      JSON.stringify({
        status: "ok",
        service: "Herwell API",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  },
});
