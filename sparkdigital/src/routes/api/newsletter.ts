import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const payloadSchema = z.object({
  email: z.string().email(),
});

export const Route = createFileRoute("/api/newsletter")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json().catch(() => ({}));
        const parsed = payloadSchema.safeParse(body);
        if (!parsed.success) {
          return new Response(
            JSON.stringify({ error: "Invalid email", issues: parsed.error.issues }),
            { status: 400 },
          );
        }

        // In production, integrate with ESP/CRM. Placeholder for now.
        console.info("[newsletter] subscribe", parsed.data.email);

        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      },
    },
  },
});
