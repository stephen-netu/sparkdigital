import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  company: z.string().optional(),
  message: z.string().min(10),
  newsletter: z.boolean().optional(),
});

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const json = await request.json().catch(() => ({}));
        const parsed = contactSchema.safeParse(json);
        if (!parsed.success) {
          return new Response(
            JSON.stringify({ error: "Invalid input", issues: parsed.error.issues }),
            { status: 400 },
          );
        }

        // In production, send to CRM/email service.
        console.info("[contact] submission", parsed.data);

        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      },
    },
  },
});
