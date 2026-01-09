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
  contentType?: 'blog' | 'case-study' | 'service' | 'default';
  author?: {
    name: string;
    bio?: string;
    avatar?: string;
  };
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
};

export type Post = PostMeta & { 
  html: string;
  excerpt?: string;
  wordCount?: number;
};

const contentDir = path.join(process.cwd(), "src", "content", "posts");

// Basic markdown parser - plugins will be loaded dynamically when needed
const md = new MarkdownIt({ 
  html: true, 
  linkify: true, 
  typographer: true,
  breaks: false
});

// Initialize markdown plugins asynchronously
let markdownInitialized = false;

async function initializeMarkdown() {
  if (markdownInitialized) return;
  
  try {
    // Dynamic imports for markdown plugins
    const [
      markdownItAttrs,
      markdownItAnchor,
      markdownItToc
    ] = await Promise.all([
      import('markdown-it-attrs'),
      import('markdown-it-anchor'),
      import('markdown-it-table-of-contents')
    ]);

    md.use(markdownItAttrs.default)
      .use(markdownItAnchor.default, {
        permalink: true,
        permalinkBefore: true,
        permalinkSymbol: '#'
      })
      .use(markdownItToc.default);
    
    markdownInitialized = true;
  } catch (error) {
    console.warn('Failed to load markdown plugins, using basic parser:', error);
    markdownInitialized = true; // Still mark as initialized to avoid retrying
  }
}

function readPostFile(filePath: string) {
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = matter(raw);
  const slug = path.basename(filePath, path.extname(filePath));
  
  // Calculate reading time (average 200 words per minute)
  const wordCount = parsed.content.split(/\s+/).length;
  const readingTimeMinutes = Math.ceil(wordCount / 200);
  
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
    readingTime: parsed.data.readingTime ?? `${readingTimeMinutes} min read`,
    contentType: parsed.data.contentType ?? 'blog',
    author: parsed.data.author ? {
      name: parsed.data.author.name ?? 'Anonymous',
      bio: parsed.data.author.bio,
      avatar: parsed.data.author.avatar
    } : undefined,
    seo: parsed.data.seo ? {
      title: parsed.data.seo.title,
      description: parsed.data.seo.description,
      keywords: Array.isArray(parsed.data.seo.keywords) 
        ? parsed.data.seo.keywords 
        : []
    } : undefined
  };

  return { meta, content: parsed.content, wordCount };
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

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const target = path.join(contentDir, `${slug}.md`);
  const targetMdx = path.join(contentDir, `${slug}.mdx`);
  const filePath = fs.existsSync(target) ? target : targetMdx;

  if (!fs.existsSync(filePath)) return null;

  // Initialize markdown plugins if needed
  await initializeMarkdown();

  const { meta, content, wordCount } = readPostFile(filePath);
  const html = md.render(content);
  
  // Generate excerpt from content if not provided
  const excerpt = meta.description || 
    content.replace(/^#+\s+.*$/gm, '') // Remove headers
           .replace(/!\[.*?\]\(.*?\)/g, '') // Remove images
           .replace(/\[.*?\]\(.*?\)/g, '') // Remove links
           .trim()
           .split('\n')[0]
           .substring(0, 160) + '...';
  
  return { 
    ...meta, 
    html, 
    excerpt,
    wordCount
  };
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
