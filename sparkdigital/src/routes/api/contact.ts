import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { siteConfig } from "~/config/site";

// Enhanced validation schema with comprehensive rules
const contactSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters")
    .regex(
      /^[a-zA-Z\s'-]+$/,
      "Name can only contain letters, spaces, hyphens, and apostrophes",
    ),
  email: z
    .string()
    .email("Please enter a valid email address")
    .max(254, "Email address is too long"),
  company: z
    .string()
    .max(100, "Company name must be less than 100 characters")
    .optional(),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be less than 2000 characters"),
  newsletter: z.boolean().optional().default(false),
  // Honeypot field for spam protection
  website: z.string().max(0, "Spam detected").optional(),
});

// Rate limiting storage (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limiting function
function checkRateLimit(ip: string): { allowed: boolean; resetTime?: number } {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 5; // Max 5 requests per 15 minutes

  const record = rateLimitStore.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + windowMs });
    return { allowed: true };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, resetTime: record.resetTime };
  }

  record.count++;
  return { allowed: true };
}

// Email notification function (mock implementation)
async function sendEmailNotification(
  data: z.infer<typeof contactSchema>,
): Promise<boolean> {
  try {
    // In production, integrate with email service like SendGrid, AWS SES, etc.
    console.info("[contact] Email notification would be sent:", {
      to: siteConfig.contactEmail,
      subject: `New Contact Form Submission from ${data.name}`,
      body: {
        name: data.name,
        email: data.email,
        company: data.company || "Not provided",
        message: data.message,
        newsletter: data.newsletter ? "Yes" : "No",
        timestamp: new Date().toISOString(),
      },
    });

    // Simulate email sending delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Mock success (in production, handle actual email service response)
    return true;
  } catch (error) {
    console.error("[contact] Email notification failed:", error);
    return false;
  }
}

// Auto-responder function (mock implementation)
async function sendAutoResponder(email: string, name: string): Promise<boolean> {
  try {
    console.info("[contact] Auto-responder would be sent:", {
      to: email,
      subject: "Thank you for contacting SparkDigital",
      body: `Hi ${name},\n\nThank you for reaching out to SparkDigital. We've received your message and will get back to you within 24 hours.\n\nBest regards,\nThe SparkDigital Team`,
    });

    await new Promise((resolve) => setTimeout(resolve, 50));
    return true;
  } catch (error) {
    console.error("[contact] Auto-responder failed:", error);
    return false;
  }
}

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          // Get client IP for rate limiting
          const clientIP =
            request.headers.get("x-forwarded-for") ||
            request.headers.get("x-real-ip") ||
            "unknown";

          // Check rate limiting
          const rateLimit = checkRateLimit(clientIP);
          if (!rateLimit.allowed) {
            return new Response(
              JSON.stringify({
                error: "Too many requests",
                message: "Please wait before submitting another form",
                resetTime: rateLimit.resetTime,
              }),
              {
                status: 429,
                headers: {
                  "Content-Type": "application/json",
                  "Retry-After": "900", // 15 minutes
                },
              },
            );
          }

          // Parse and validate request body
          const json = await request.json().catch(() => ({}));
          const parsed = contactSchema.safeParse(json);

          if (!parsed.success) {
            return new Response(
              JSON.stringify({
                error: "Validation failed",
                issues: parsed.error.issues.map((issue) => ({
                  field: issue.path.join("."),
                  message: issue.message,
                })),
              }),
              {
                status: 400,
                headers: { "Content-Type": "application/json" },
              },
            );
          }

          const data = parsed.data;

          // Check honeypot field for spam
          if (data.website && data.website.length > 0) {
            console.warn("[contact] Spam detected via honeypot field");
            // Return success to avoid revealing spam detection
            return new Response(
              JSON.stringify({ success: true, message: "Thank you for your message!" }),
              {
                status: 200,
                headers: { "Content-Type": "application/json" },
              },
            );
          }

          // Send email notification
          const emailSent = await sendEmailNotification(data);
          if (!emailSent) {
            console.error("[contact] Failed to send email notification");
            return new Response(
              JSON.stringify({
                error: "Internal server error",
                message: "Failed to process your request. Please try again later.",
              }),
              {
                status: 500,
                headers: { "Content-Type": "application/json" },
              },
            );
          }

          // Send auto-responder
          const autoResponderSent = await sendAutoResponder(data.email, data.name);
          if (!autoResponderSent) {
            console.warn("[contact] Auto-responder failed, but continuing");
          }

          // Log successful submission
          console.info("[contact] Successful submission:", {
            name: data.name,
            email: data.email,
            company: data.company,
            newsletter: data.newsletter,
            timestamp: new Date().toISOString(),
            ip: clientIP,
          });

          return new Response(
            JSON.stringify({
              success: true,
              message:
                "Thank you for your message! We'll get back to you within 24 hours.",
            }),
            {
              status: 200,
              headers: { "Content-Type": "application/json" },
            },
          );
        } catch (error) {
          console.error("[contact] Unexpected error:", error);
          return new Response(
            JSON.stringify({
              error: "Internal server error",
              message: "An unexpected error occurred. Please try again later.",
            }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
      },
    },
  },
});
