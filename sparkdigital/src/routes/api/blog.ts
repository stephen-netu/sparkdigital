import { createFileRoute } from "@tanstack/react-router";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

import { auth } from "~/lib/auth/auth";
import { db } from "~/lib/db";
import { post } from "~/lib/db/schema";
import { blogSchema } from "~/lib/validations/content";
import { generateSlug, generateUniqueSlug } from "~/lib/utils/slug";

export const Route = createFileRoute("/api/blog")({
  validateSearch: z.object({
    published: z.coerce.boolean().optional().default(true),
    limit: z.coerce.number().int().min(1).max(50).optional().default(10),
    offset: z.coerce.number().int().min(0).optional().default(0),
  }),
  server: {
    handlers: {
      GET: async ({ search }) => {
        try {
          const query = db
            .select({
              id: post.id,
              title: post.title,
              slug: post.slug,
              excerpt: post.excerpt,
              content: post.content,
              published: post.published,
              publishedAt: post.publishedAt,
              authorId: post.authorId,
              createdAt: post.createdAt,
              updatedAt: post.updatedAt,
            })
            .from(post)
            .orderBy(desc(post.publishedAt), desc(post.createdAt))
            .limit(search.limit)
            .offset(search.offset);

          // Only filter by published status if specified
          if (search.published !== undefined) {
            query.where(eq(post.published, search.published));
          }

          const posts = await query;

          return Response.json({
            posts,
            pagination: {
              limit: search.limit,
              offset: search.offset,
              hasMore: posts.length === search.limit,
            },
          });
        } catch (error) {
          console.error("[api/blog] Error fetching posts:", error);
          return new Response(
            JSON.stringify({
              error: "Internal server error",
              message: "Failed to fetch posts",
            }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
      },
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
          const parsed = blogSchema.safeParse(body);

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
          const existingPosts = await db
            .select({ slug: post.slug })
            .from(post)
            .where(eq(post.authorId, session.user.id));
          
          const existingSlugs = existingPosts.map(p => p.slug);
          const slug = generateUniqueSlug(baseSlug, existingSlugs);

          // Create the post
          const newPost = await db.insert(post).values({
            title: data.title,
            slug,
            excerpt: data.excerpt,
            content: data.content,
            published: data.published,
            publishedAt: data.published ? new Date() : null,
            authorId: session.user.id,
          }).returning();

          console.info("[blog] Post created:", {
            id: newPost[0].id,
            title: newPost[0].title,
            slug: newPost[0].slug,
            published: newPost[0].published,
            authorId: session.user.id,
          });

          return new Response(
            JSON.stringify(newPost[0]),
            {
              status: 201,
              headers: { "Content-Type": "application/json" },
            },
          );
        } catch (error) {
          console.error("[blog] Unexpected error:", error);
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
