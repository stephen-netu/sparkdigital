import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import fs from "node:fs";
import path from "node:path";

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category?: string;
  tags?: string[];
  hero?: string;
  readingTime?: string;
  contentType?: "blog" | "case-study" | "service" | "default";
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

// Common SEO keywords for marketing content
const COMMON_KEYWORDS = [
  "digital marketing", "AI marketing", "data analytics", "performance optimization",
  "content strategy", "conversion optimization", "marketing automation", "ROI",
  "customer acquisition", "brand strategy", "social media marketing", "SEO",
  "paid advertising", "email marketing", "marketing attribution", "creative testing"
];

function extractKeywordsFromContent(content: string, existingKeywords: string[] = []): string[] {
  // Extract words from content (remove markdown, HTML, and common words)
  const cleanContent = content
    .toLowerCase()
    .replace(/[#*`_~]/g, '') // Remove markdown symbols
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/\b(the|and|or|but|in|on|at|to|for|of|with|by|is|are|was|were|be|been|have|has|had|do|does|did|will|would|could|should|may|might|must|can|this|that|these|those|a|an|as|if|then|else|when|where|why|how|what|which|who|whom|whose|all|any|both|each|few|more|most|other|some|such|no|nor|not|only|own|same|so|than|too|very|just)\b/g, '') // Remove common words
    .replace(/\s+/g, ' ')
    .trim();

  // Extract phrases (2-3 word combinations) and single words
  const words = cleanContent.split(' ').filter(word => word.length > 3);
  const phrases = [];
  
  // Extract 2-word phrases
  for (let i = 0; i < words.length - 1; i++) {
    phrases.push(`${words[i]} ${words[i + 1]}`);
  }
  
  // Extract 3-word phrases
  for (let i = 0; i < words.length - 2; i++) {
    phrases.push(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
  }

  // Count frequency
  const allTerms = [...words, ...phrases];
  const frequency: Record<string, number> = {};
  
  allTerms.forEach(term => {
    frequency[term] = (frequency[term] || 0) + 1;
  });

  // Sort by frequency and filter for meaningful terms
  const sortedTerms = Object.entries(frequency)
    .filter(([term, count]) => count >= 2 && term.length <= 50) // Appear at least twice, reasonable length
    .sort(([, a], [, b]) => b - a)
    .map(([term]) => term);

  // Combine with existing keywords and common marketing keywords
  const combinedKeywords = [
    ...existingKeywords,
    ...sortedTerms.slice(0, 5), // Top 5 extracted keywords
    ...COMMON_KEYWORDS.filter(keyword => 
      cleanContent.includes(keyword.toLowerCase()) && 
      !existingKeywords.includes(keyword)
    ).slice(0, 3) // Top 3 relevant common keywords
  ];

  // Remove duplicates and limit to 10 keywords
  return Array.from(new Set(combinedKeywords)).slice(0, 10);
}

function extractDescriptionFromContent(content: string, existingDescription?: string): string {
  if (existingDescription && existingDescription.length >= 120) {
    return existingDescription;
  }

  // Clean content: remove markdown, HTML, and extract meaningful text
  const cleanContent = content
    .replace(/^#+\s+/gm, '') // Remove headers
    .replace(/!\[.*?\]\(.*?\)/g, '') // Remove images
    .replace(/\[.*?\]\(.*?\)/g, '') // Remove links
    .replace(/```[\s\S]*?```/g, '') // Remove code blocks
    .replace(/`[^`]*`/g, '') // Remove inline code
    .replace(/^\s*[-*+]\s+/gm, '') // Remove list markers
    .replace(/^\s*\d+\.\s+/gm, '') // Remove numbered list markers
    .replace(/^\s*>\s+/gm, '') // Remove blockquote markers
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/\n{3,}/g, '\n\n') // Normalize multiple newlines
    .trim();

  // Try to find a good paragraph
  const paragraphs = cleanContent.split('\n\n').filter(p => p.length > 50);
  
  if (paragraphs.length > 0) {
    // Use the first meaningful paragraph
    let description = paragraphs[0];
    
    // If it's too long, truncate it
    if (description.length > 160) {
      description = description.substring(0, 157) + "...";
    }
    
    return description;
  }

  // Fallback: use the first few sentences
  const sentences = cleanContent.split('.').filter(s => s.trim().length > 20);
  if (sentences.length > 0) {
    let description = sentences[0].trim();
    if (description.length > 160) {
      description = description.substring(0, 157) + "...";
    }
    return description + '.';
  }

  // Final fallback: first 160 characters
  const fallback = cleanContent.substring(0, 160);
  return fallback.length === 160 ? fallback + "..." : fallback;
}

const contentDir = path.join(process.cwd(), "src", "content", "posts");

// Basic markdown parser - plugins will be loaded dynamically when needed
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: false,
});

// Initialize markdown plugins asynchronously
let markdownInitialized = false;

async function initializeMarkdown() {
  if (markdownInitialized) return;

  try {
    // Dynamic imports for markdown plugins
    const [markdownItAttrs, markdownItAnchor, markdownItToc] = await Promise.all([
      import("markdown-it-attrs"),
      import("markdown-it-anchor"),
      import("markdown-it-table-of-contents"),
    ]);

    md.use(markdownItAttrs.default)
      .use(markdownItAnchor.default, {
        permalink: true,
        permalinkBefore: true,
        permalinkSymbol: "#",
      })
      .use(markdownItToc.default);

    markdownInitialized = true;
  } catch (error) {
    console.warn("Failed to load markdown plugins, using basic parser:", error);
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

  // Extract SEO metadata from content if not explicitly provided
  const extractedDescription = extractDescriptionFromContent(parsed.content, parsed.data.description);
  const extractedKeywords = extractKeywordsFromContent(parsed.content, parsed.data.tags || []);

  const meta: PostMeta = {
    slug,
    title: parsed.data.title ?? slug,
    description: extractedDescription,
    date: parsed.data.date ?? "",
    category: parsed.data.category,
    tags: Array.isArray(parsed.data.tags)
      ? parsed.data.tags.filter((t: unknown): t is string => typeof t === "string")
      : [],
    hero: parsed.data.hero,
    readingTime: parsed.data.readingTime ?? `${readingTimeMinutes} min read`,
    contentType: parsed.data.contentType ?? "blog",
    author: parsed.data.author
      ? {
          name: parsed.data.author.name ?? "Anonymous",
          bio: parsed.data.author.bio,
          avatar: parsed.data.author.avatar,
        }
      : undefined,
    seo: {
      title: parsed.data.seo?.title,
      description: parsed.data.seo?.description || extractedDescription,
      keywords: Array.isArray(parsed.data.seo?.keywords)
        ? parsed.data.seo.keywords
        : extractedKeywords,
    },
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

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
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
  const excerpt =
    meta.description ||
    content
      .replace(/^#+\s+.*$/gm, "") // Remove headers
      .replace(/!\[.*?\]\(.*?\)/g, "") // Remove images
      .replace(/\[.*?\]\(.*?\)/g, "") // Remove links
      .trim()
      .split("\n")[0]
      .substring(0, 160) + "...";

  return {
    ...meta,
    html,
    excerpt,
    wordCount,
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
  return Array.from(new Set(getAllPosts().flatMap((post) => post.tags ?? []))).sort();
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
