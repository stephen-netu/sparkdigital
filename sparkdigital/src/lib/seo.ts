import { siteConfig } from "~/config/site";
import type { PostMeta, Post } from "~/lib/content";

type SEOInput = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  keywords?: string[];
  author?: string;
  publishDate?: string;
  modifiedDate?: string;
  category?: string;
  tags?: string[];
};

export function extractSeoFromPost(post: PostMeta | Post): SEOInput {
  const title = post.seo?.title || post.title;
  const description = post.seo?.description || post.description;
  const keywords = post.seo?.keywords || post.tags || [];
  const author = post.author?.name;
  const publishDate = post.date ? (() => {
    try {
      const date = new Date(post.date);
      return isNaN(date.getTime()) ? undefined : date.toISOString();
    } catch {
      return undefined;
    }
  })() : undefined;
  const category = post.category;
  const tags = post.tags || [];

  return {
    title,
    description,
    keywords,
    author,
    publishDate,
    category,
    tags,
  };
}

export function buildSeoFromPost(post: PostMeta | Post, path?: string) {
  const seoData = extractSeoFromPost(post);
  return buildSeo({
    ...seoData,
    path,
    image: post.hero,
    type: "article",
  });
}

export function buildSeo({
  title,
  description,
  path = "",
  image = `${siteConfig.url}/og-default.svg`,
  type = "website",
  keywords = [],
  author,
  publishDate,
  modifiedDate,
  category,
  tags = [],
}: SEOInput) {
  const url = `${siteConfig.url}${siteConfig.basePath}${path}`;
  const keywordsString = keywords.length > 0 ? keywords.join(", ") : "";
  
  return {
    meta: [
      { title: `${title} | ${siteConfig.name}` },
      { name: "description", content: description },
      { name: "keywords", content: keywordsString },
      { name: "author", content: author || siteConfig.name },
      { name: "og:title", content: title },
      { name: "og:description", content: description },
      { name: "og:type", content: type },
      { name: "og:url", content: url },
      { name: "og:site_name", content: siteConfig.name },
      { name: "og:image", content: image },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      ...(publishDate ? [{ name: "article:published_time", content: publishDate }] : []),
      ...(modifiedDate ? [{ name: "article:modified_time", content: modifiedDate }] : []),
      ...(author ? [{ name: "article:author", content: author }] : []),
      ...(category ? [{ name: "article:section", content: category }] : []),
      ...(tags.length > 0 ? tags.map(tag => ({ name: "article:tag", content: tag })) : []),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": type === "article" ? "Article" : "Organization",
          name: siteConfig.name,
          url,
          description,
          sameAs: Object.values(siteConfig.social),
          ...(type === "article" && {
            headline: title,
            author: author ? {
              "@type": "Person",
              name: author,
            } : {
              "@type": "Organization",
              name: siteConfig.name,
            },
            publisher: {
              "@type": "Organization",
              name: siteConfig.name,
              url: siteConfig.url,
              logo: {
                "@type": "ImageObject",
                url: `${siteConfig.url}/logo.png`,
                width: 512,
                height: 512,
              },
            },
            datePublished: publishDate,
            dateModified: modifiedDate || publishDate,
            mainEntityOfPage: url,
            articleSection: category,
            keywords: keywordsString,
            about: keywordsString ? keywordsString.split(", ").map(keyword => ({
              "@type": "Thing",
              name: keyword.trim(),
            })) : undefined,
            image: image ? {
              "@type": "ImageObject",
              url: image,
              width: 1200,
              height: 630,
            } : undefined,
            wordCount: keywordsString ? keywordsString.split(" ").length : undefined,
            inLanguage: "en-US",
            isPartOf: {
              "@type": "Blog",
              name: "SparkDigital Blog",
              url: `${siteConfig.url}/blog`,
              publisher: {
                "@type": "Organization",
                name: siteConfig.name,
                url: siteConfig.url,
              },
            },
          }),
        }),
      },
      // Add breadcrumbs for articles
      ...(type === "article" ? [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: siteConfig.url,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Blog",
              item: `${siteConfig.url}/blog`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: title,
              item: url,
            },
          ],
        }),
      }] : []),
    ],
  };
}
