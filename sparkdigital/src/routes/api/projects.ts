import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { auth } from "~/lib/auth/auth";
import { db } from "~/lib/db";
import { project } from "~/lib/db/schema";
import { projectSchema } from "~/lib/validations/content";
import { generateSlug, generateUniqueSlug } from "~/lib/utils/slug";

export const Route = createFileRoute("/api/projects")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          // Get session
          const session = await auth.api.getSession({
            headers: request.headers,
          });

          if (!session?.user?.id) {
            return new Response(
              JSON.stringify({
                error: "Unauthorized",
                message: "You must be logged in to create content",
              }),
              {
                status: 401,
                headers: { "Content-Type": "application/json" },
              },
            );
          }

          // Parse and validate request body
          const body = await request.json().catch(() => ({}));
          const parsed = projectSchema.safeParse(body);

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

          // Generate unique slug
          const baseSlug = generateSlug(data.title);
          
          // Check for existing slugs
          const existingProjects = await db
            .select({ slug: project.slug })
            .from(project)
            .where(eq(project.authorId, session.user.id));
          
          const existingSlugs = existingProjects.map(p => p.slug);
          const slug = generateUniqueSlug(baseSlug, existingSlugs);

          // Create the project
          const newProject = await db.insert(project).values({
            title: data.title,
            slug,
            client: data.client || null,
            description: data.description,
            results: data.results ? JSON.parse(data.results) : null,
            images: data.images || null,
            published: data.published,
            publishedAt: data.published ? new Date() : null,
            authorId: session.user.id,
          }).returning();

          console.info("[projects] Project created:", {
            id: newProject[0].id,
            title: newProject[0].title,
            slug: newProject[0].slug,
            published: newProject[0].published,
            authorId: session.user.id,
          });

          return new Response(
            JSON.stringify(newProject[0]),
            {
              status: 201,
              headers: { "Content-Type": "application/json" },
            },
          );
        } catch (error) {
          console.error("[projects] Unexpected error:", error);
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
