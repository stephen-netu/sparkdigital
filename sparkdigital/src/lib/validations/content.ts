import { z } from "zod";

export const blogSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters").max(240, "Excerpt must be less than 240 characters"),
  content: z.string().min(50, "Content must be at least 50 characters"),
  published: z.boolean(),
});

export const projectSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  client: z.string().optional(),
  description: z.string().min(30, "Description must be at least 30 characters"),
  results: z.string().optional(),
  images: z.array(z.string()).max(8, "Maximum 8 images allowed").optional(),
  published: z.boolean(),
});

export type BlogInput = z.infer<typeof blogSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
