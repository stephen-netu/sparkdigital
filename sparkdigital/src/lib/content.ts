import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category?: string;
  tags?: string[];
  hero?: string;
  readingTime?: string;
};

export type Post = PostMeta & { html: string };

const contentDir = path.join(process.cwd(), "src", "content", "posts");
const md = new MarkdownIt({ html: true, linkify: true });

function readPostFile(filePath: string) {
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = matter(raw);
  const slug = path.basename(filePath, path.extname(filePath));
  const meta: PostMeta = {
    slug,
    title: parsed.data.title ?? slug,
    description: parsed.data.description ?? "",
    date: parsed.data.date ?? "",
    category: parsed.data.category,
    tags: Array.isArray(parsed.data.tags)
      ? parsed.data.tags.filter((t: unknown): t is string => typeof t === "string")
      : [],
    hero: parsed.data.hero,
    readingTime: parsed.data.readingTime,
  };

  return { meta, content: parsed.content };
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(contentDir)) return [];
  const files = fs
    .readdirSync(contentDir)
    .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"));

  const posts = files.map((file) => {
    const { meta } = readPostFile(path.join(contentDir, file));
    return meta;
  });

  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export function getPostBySlug(slug: string): Post | null {
  const target = path.join(contentDir, `${slug}.md`);
  const targetMdx = path.join(contentDir, `${slug}.mdx`);
  const filePath = fs.existsSync(target) ? target : targetMdx;

  if (!fs.existsSync(filePath)) return null;

  const { meta, content } = readPostFile(filePath);
  const html = md.render(content);
  return { ...meta, html };
}

export function searchPosts({
  q,
  tag,
  category,
}: {
  q?: string;
  tag?: string;
  category?: string;
}): PostMeta[] {
  const normalized = getAllPosts();
  return normalized.filter((post) => {
    const matchesQuery = q
      ? `${post.title} ${post.description}`.toLowerCase().includes(q.toLowerCase())
      : true;
    const matchesTag = tag ? post.tags?.includes(tag) : true;
    const matchesCategory = category
      ? post.category?.toLowerCase() === category.toLowerCase()
      : true;
    return matchesQuery && matchesTag && matchesCategory;
  });
}

export function paginatePosts(posts: PostMeta[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return {
    items: posts.slice(start, end),
    total: posts.length,
    pages: Math.max(1, Math.ceil(posts.length / pageSize)),
    page,
  };
}

export function getAllTags() {
  return Array.from(
    new Set(getAllPosts().flatMap((post) => post.tags ?? [])),
  ).sort();
}

export function getAllCategories() {
  return Array.from(
    new Set(
      getAllPosts()
        .map((post) => post.category)
        .filter((c): c is string => typeof c === "string"),
    ),
  ).sort();
}
