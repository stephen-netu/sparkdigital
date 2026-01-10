import { type PostMeta } from "./content";

export interface ContentStyleConfig {
  contentType: "blog" | "case-study" | "service" | "default";
  theme?: "light" | "dark" | "auto";
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
  spacing?: "tight" | "normal" | "relaxed";
}

export function getContentStyleClasses(config: ContentStyleConfig): string {
  const { contentType, maxWidth = "lg", spacing = "normal" } = config;

  const baseClasses = [
    "prose prose-gray max-w-none",
    "prose-headings:font-semibold prose-headings:tracking-tight",
    "prose-h1:text-3xl prose-h1:mb-6 prose-h1:mt-8 first:prose-h1:mt-0",
    "prose-h2:text-2xl prose-h2:mb-4 prose-h2:mt-8",
    "prose-h3:text-xl prose-h3:mb-3 prose-h3:mt-6",
    "prose-h4:text-lg prose-h4:mb-2 prose-h4:mt-4",
    "prose-p:mb-4 prose-p:leading-relaxed",
    "prose-a:text-primary prose-a:no-underline hover:prose-a:underline",
    "prose-strong:font-semibold prose-strong:text-foreground",
    "prose-em:italic prose-em:text-muted-foreground",
    "prose-blockquote:border-l-4 prose-blockquote:border-primary/20",
    "prose-blockquote:pl-6 prose-blockquote:italic prose-blockquote:text-muted-foreground",
    "prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded",
    "prose-code:text-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none",
    "prose-pre:bg-muted prose-pre:border prose-pre:rounded-lg prose-pre:p-4",
    "prose-pre:overflow-x-auto prose-pre:text-sm",
    "prose-ul:mb-4 prose-ol:mb-4",
    "prose-li:mb-1 prose-li:leading-relaxed",
    "prose-img:rounded-lg prose-img:shadow-sm",
    "prose-hr:border-border prose-hr:my-8",
    "prose-table:border-collapse prose-table:border prose-table:border-border",
    "prose-th:border prose-th:border-border prose-th:bg-muted prose-th:px-4 prose-th:py-2",
    "prose-td:border prose-td:border-border prose-td:px-4 prose-td:py-2",
    // Dark mode adjustments
    "dark:prose-invert",
    "dark:prose-headings:text-foreground",
    "dark:prose-p:text-foreground/90",
    "dark:prose-strong:text-foreground",
    "dark:prose-code:bg-muted/50",
    "dark:prose-pre:bg-muted/50",
  ];

  // Content type specific styles
  const contentTypeClasses = {
    blog: [
      "prose-h1:text-4xl prose-h1:font-bold",
      "prose-lead:text-xl prose-lead:text-muted-foreground prose-lead:mb-6",
    ],
    "case-study": [
      "prose-h2:text-primary prose-h2:border-b prose-h2:border-border prose-h2:pb-2",
      "prose-blockquote:bg-muted/50 prose-blockquote:p-4 prose-blockquote:rounded-lg",
    ],
    service: [
      "prose-ul:grid prose-ul:gap-2 prose-ul:list-none prose-ul:pl-0",
      "prose-li:bg-muted/30 prose-li:p-3 prose-li:rounded prose-li:border-l-2 prose-li:border-primary",
    ],
    default: [],
  };

  // Max width classes
  const maxWidthClasses = {
    sm: "max-w-2xl",
    md: "max-w-3xl",
    lg: "max-w-4xl",
    xl: "max-w-5xl",
    "2xl": "max-w-6xl",
    full: "max-w-none",
  };

  // Spacing classes
  const spacingClasses = {
    tight: "space-y-4",
    normal: "space-y-6",
    relaxed: "space-y-8",
  };

  return [
    ...baseClasses,
    ...contentTypeClasses[contentType],
    maxWidthClasses[maxWidth],
    spacingClasses[spacing],
  ].join(" ");
}

export function getContentTypeFromMeta(
  meta: PostMeta,
): ContentStyleConfig["contentType"] {
  return meta.contentType || "blog";
}

export function generateContentExcerpt(content: string, maxLength: number = 160): string {
  const cleaned = content
    .replace(/^#+\s+.*$/gm, "") // Remove headers
    .replace(/!\[.*?\]\(.*?\)/g, "") // Remove images
    .replace(/\[.*?\]\(.*?\)/g, "") // Remove links
    .replace(/`[^`]*`/g, "") // Remove inline code
    .replace(/```[\s\S]*?```/g, "") // Remove code blocks
    .replace(/\*\*(.*?)\*\*/g, "$1") // Remove bold formatting
    .replace(/\*(.*?)\*/g, "$1") // Remove italic formatting
    .trim()
    .split("\n")[0];

  if (cleaned.length <= maxLength) {
    return cleaned;
  }

  return cleaned.substring(0, maxLength) + "...";
}

export function calculateReadingTime(
  content: string,
  wordsPerMinute: number = 200,
): string {
  const wordCount = content
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  return `${Math.max(1, minutes)} min read`;
}

export function extractHeadings(
  html: string,
): Array<{ level: number; text: string; id: string }> {
  const headingRegex = /<h([1-6])[^>]*id="([^"]*)"[^>]*>(.*?)<\/h[1-6]>/gi;
  const headings: Array<{ level: number; text: string; id: string }> = [];
  let match;

  while ((match = headingRegex.exec(html)) !== null) {
    headings.push({
      level: parseInt(match[1]),
      text: match[3].replace(/<[^>]*>/g, ""), // Strip HTML tags
      id: match[2],
    });
  }

  return headings;
}

export function generateTableOfContents(
  headings: Array<{ level: number; text: string; id: string }>,
): string {
  if (headings.length === 0) return "";

  let toc = '<nav class="table-of-contents"><ol>';
  let currentLevel = 0;

  for (const heading of headings) {
    if (heading.level > currentLevel) {
      // Open new nested list
      for (let i = currentLevel; i < heading.level - 1; i++) {
        toc += "<li><ol>";
      }
      currentLevel = heading.level;
    } else if (heading.level < currentLevel) {
      // Close nested lists
      for (let i = currentLevel; i > heading.level; i--) {
        toc += "</ol></li>";
      }
      currentLevel = heading.level;
    }

    toc += `<li><a href="#${heading.id}">${heading.text}</a></li>`;
  }

  // Close remaining lists
  for (let i = currentLevel; i > 0; i--) {
    toc += "</ol>";
    if (i > 1) toc += "</li>";
  }

  toc += "</nav>";
  return toc;
}
