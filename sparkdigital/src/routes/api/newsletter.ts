import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

// Enhanced validation schema for newsletter signup
const newsletterSchema = z.object({
  email: z
    .string()
    .email("Please enter a valid email address")
    .max(254, "Email address is too long")
    .toLowerCase(),
  // Optional fields for better segmentation
  firstName: z.string().max(50, "First name must be less than 50 characters").optional(),
  interests: z
    .array(
      z.enum([
        "ai-marketing",
        "performance-media",
        "analytics",
        "case-studies",
        "industry-insights",
      ]),
    )
    .optional(),
  // Honeypot field for spam protection
  website: z.string().max(0, "Spam detected").optional(),
});

// Rate limiting storage (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limiting function
function checkRateLimit(ip: string): { allowed: boolean; resetTime?: number } {
  const now = Date.now();
  const windowMs = 5 * 60 * 1000; // 5 minutes
  const maxRequests = 3; // Max 3 newsletter signups per 5 minutes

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

// Email service integration (mock implementation)
async function subscribeToNewsletter(
  data: z.infer<typeof newsletterSchema>,
): Promise<{ success: boolean; error?: string }> {
  try {
    // In production, integrate with email service provider like:
    // - Mailchimp
    // - ConvertKit
    // - SendGrid
    // - AWS SES with subscription management
    console.info("[newsletter] Subscription would be processed:", {
      email: data.email,
      firstName: data.firstName || "Not provided",
      interests: data.interests || [],
      timestamp: new Date().toISOString(),
    });

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 200));

    // Mock different scenarios for testing
    const mockScenarios = {
      // 90% success rate
      success: Math.random() < 0.9,
      // Simulate already subscribed scenario
      alreadySubscribed: data.email.includes("existing"),
      // Simulate invalid email scenario
      invalidEmail: data.email.includes("invalid"),
    };

    if (mockScenarios.invalidEmail) {
      return { success: false, error: "Invalid email address" };
    }

    if (mockScenarios.alreadySubscribed) {
      return { success: false, error: "Email already subscribed" };
    }

    if (!mockScenarios.success) {
      return { success: false, error: "Service temporarily unavailable" };
    }

    return { success: true };
  } catch (error) {
    console.error("[newsletter] Subscription failed:", error);
    return { success: false, error: "Internal service error" };
  }
}

// Welcome email function (mock implementation)
async function sendWelcomeEmail(email: string, firstName?: string): Promise<boolean> {
  try {
    const name = firstName || "there";
    console.info("[newsletter] Welcome email would be sent:", {
      to: email,
      subject: "Welcome to SparkDigital Insights",
      body: `Hi ${name},\n\nWelcome to SparkDigital's newsletter! You'll receive our latest insights on AI-driven marketing, performance optimization, and industry trends.\n\nExpect your first newsletter within the next week.\n\nBest regards,\nThe SparkDigital Team`,
    });

    await new Promise((resolve) => setTimeout(resolve, 100));
    return true;
  } catch (error) {
    console.error("[newsletter] Welcome email failed:", error);
    return false;
  }
}

export const Route = createFileRoute("/api/newsletter")({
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
                message: "Please wait before subscribing again",
                resetTime: rateLimit.resetTime,
              }),
              {
                status: 429,
                headers: {
                  "Content-Type": "application/json",
                  "Retry-After": "300", // 5 minutes
                },
              },
            );
          }

          // Parse and validate request body
          const body = await request.json().catch(() => ({}));
          const parsed = newsletterSchema.safeParse(body);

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
            console.warn("[newsletter] Spam detected via honeypot field");
            // Return success to avoid revealing spam detection
            return new Response(
              JSON.stringify({
                success: true,
                message: "Thank you for subscribing to our newsletter!",
              }),
              {
                status: 200,
                headers: { "Content-Type": "application/json" },
              },
            );
          }

          // Subscribe to newsletter
          const subscriptionResult = await subscribeToNewsletter(data);

          if (!subscriptionResult.success) {
            // Handle specific error cases
            if (subscriptionResult.error === "Email already subscribed") {
              return new Response(
                JSON.stringify({
                  error: "Already subscribed",
                  message: "This email is already subscribed to our newsletter.",
                }),
                {
                  status: 409, // Conflict
                  headers: { "Content-Type": "application/json" },
                },
              );
            }

            if (subscriptionResult.error === "Invalid email address") {
              return new Response(
                JSON.stringify({
                  error: "Invalid email",
                  message: "Please provide a valid email address.",
                }),
                {
                  status: 400,
                  headers: { "Content-Type": "application/json" },
                },
              );
            }

            // Generic error for other cases
            return new Response(
              JSON.stringify({
                error: "Subscription failed",
                message: "Unable to process subscription. Please try again later.",
              }),
              {
                status: 500,
                headers: { "Content-Type": "application/json" },
              },
            );
          }

          // Send welcome email
          const welcomeEmailSent = await sendWelcomeEmail(data.email, data.firstName);
          if (!welcomeEmailSent) {
            console.warn("[newsletter] Welcome email failed, but subscription succeeded");
          }

          // Log successful subscription
          console.info("[newsletter] Successful subscription:", {
            email: data.email,
            firstName: data.firstName,
            interests: data.interests,
            timestamp: new Date().toISOString(),
            ip: clientIP,
          });

          return new Response(
            JSON.stringify({
              success: true,
              message:
                "Thank you for subscribing! Check your email for a welcome message.",
            }),
            {
              status: 200,
              headers: { "Content-Type": "application/json" },
            },
          );
        } catch (error) {
          console.error("[newsletter] Unexpected error:", error);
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
