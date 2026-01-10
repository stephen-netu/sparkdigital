import { describe, it, expect } from "vitest";
import { extractSeoFromPost, buildSeoFromPost } from "~/lib/seo";
import type { PostMeta } from "~/lib/content";

describe("CMS-SEO Integration Tests", () => {
  // Test with a realistic blog post
  const testPost: PostMeta = {
    slug: "ai-marketing-strategy",
    title: "AI-Driven Marketing Strategy: A Complete Guide",
    description: "Learn how to implement AI-driven marketing strategies that deliver measurable results.",
    date: "2024-01-15",
    category: "AI",
    tags: ["AI", "marketing", "strategy", "automation"],
    hero: "https://example.com/hero.jpg",
    readingTime: "5 min read",
    contentType: "blog",
    author: {
      name: "SparkDigital Team",
      bio: "AI-driven digital marketing experts",
    },
    seo: {
      title: "AI Marketing Strategy Guide | SparkDigital",
      description: "Complete guide to implementing AI-driven marketing strategies for better ROI and automation.",
      keywords: ["AI marketing", "marketing automation", "digital strategy", "ROI optimization"],
    },
  };

  // Test with minimal post data
  const minimalPost: PostMeta = {
    slug: "minimal-post",
    title: "Minimal Post",
    description: "A simple post with minimal metadata.",
    date: "2024-01-15",
  };

  it("should extract SEO metadata from post with explicit SEO frontmatter", () => {
    const seoData = extractSeoFromPost(testPost);
    
    expect(seoData.title).toBe(testPost.seo?.title);
    expect(seoData.description).toBe(testPost.seo?.description);
    expect(seoData.keywords).toEqual(testPost.seo?.keywords);
    expect(seoData.author).toBe(testPost.author?.name);
    expect(seoData.category).toBe(testPost.category);
    expect(seoData.tags).toEqual(testPost.tags);
    expect(seoData.publishDate).toBe("2024-01-15T00:00:00.000Z");
  });

  it("should fallback to post metadata when SEO frontmatter is missing", () => {
    const seoData = extractSeoFromPost(minimalPost);
    
    expect(seoData.title).toBe(minimalPost.title);
    expect(seoData.description).toBe(minimalPost.description);
    expect(seoData.keywords).toEqual([]); // No tags, so empty keywords
    expect(seoData.author).toBeUndefined();
    expect(seoData.category).toBeUndefined();
    expect(seoData.tags).toEqual([]);
    expect(seoData.publishDate).toBe("2024-01-15T00:00:00.000Z");
  });

  it("should handle invalid dates gracefully", () => {
    const postWithInvalidDate: PostMeta = {
      ...minimalPost,
      date: "invalid-date",
    };
    
    const seoData = extractSeoFromPost(postWithInvalidDate);
    expect(seoData.publishDate).toBeUndefined();
  });

  it("should build complete SEO metadata from post", () => {
    const seoMetadata = buildSeoFromPost(testPost, "/blog/ai-marketing-strategy");
    
    // Should have required structure
    expect(seoMetadata).toHaveProperty("meta");
    expect(seoMetadata).toHaveProperty("links");
    expect(seoMetadata).toHaveProperty("scripts");
    
    // Meta tags
    const metaTags = seoMetadata.meta || [];
    expect(metaTags.some(tag => tag.name === "description")).toBe(true);
    expect(metaTags.some(tag => tag.name === "keywords")).toBe(true);
    expect(metaTags.some(tag => tag.name === "og:title")).toBe(true);
    expect(metaTags.some(tag => tag.name === "og:description")).toBe(true);
    expect(metaTags.some(tag => tag.name === "twitter:title")).toBe(true);
    expect(metaTags.some(tag => tag.name === "twitter:description")).toBe(true);
    
    // Article-specific tags
    expect(metaTags.some(tag => tag.name === "article:published_time")).toBe(true);
    expect(metaTags.some(tag => tag.name === "article:author")).toBe(true);
    expect(metaTags.some(tag => tag.name === "article:section")).toBe(true);
    
    // Tags as article tags
    const articleTags = metaTags.filter(tag => tag.name === "article:tag");
    expect(articleTags.length).toBe(testPost.tags?.length);
    
    // Canonical link
    const links = seoMetadata.links || [];
    expect(links.some(link => link.rel === "canonical")).toBe(true);
    
    // Structured data
    const scripts = seoMetadata.scripts || [];
    expect(scripts.some(script => script.type === "application/ld+json")).toBe(true);
  });

  it("should include breadcrumbs for articles", () => {
    const seoMetadata = buildSeoFromPost(testPost, "/blog/ai-marketing-strategy");
    const scripts = seoMetadata.scripts || [];
    
    // Should have at least 2 scripts (main article + breadcrumbs)
    expect(scripts.length).toBeGreaterThanOrEqual(2);
    
    // Should have breadcrumb structured data
    const breadcrumbScript = scripts.find(script => 
      script.type === "application/ld+json" && 
      script.children && 
      script.children.includes("BreadcrumbList")
    );
    expect(breadcrumbScript).toBeDefined();
  });

  it("should produce valid JSON-LD structured data", () => {
    const seoMetadata = buildSeoFromPost(testPost, "/blog/ai-marketing-strategy");
    const scripts = seoMetadata.scripts || [];
    
    scripts.forEach((script, index) => {
      if (script.type === "application/ld+json" && script.children) {
        // Should be valid JSON
        expect(() => JSON.parse(script.children)).not.toThrow();
        
        const structuredData = JSON.parse(script.children);
        
        // Should have required JSON-LD properties
        expect(structuredData).toHaveProperty("@context", "https://schema.org");
        expect(structuredData).toHaveProperty("@type");
        
        // Only check name/url/description for the main article schema, not breadcrumbs
        if (structuredData["@type"] === "Article") {
          expect(structuredData).toHaveProperty("name");
          expect(structuredData).toHaveProperty("url");
          expect(structuredData).toHaveProperty("description");
        }
      }
    });
  });

  it("should prioritize SEO frontmatter over post metadata", () => {
    const postWithConflictingData: PostMeta = {
      ...testPost,
      title: "Different Title",
      description: "Different description",
      seo: {
        title: "SEO Title",
        description: "SEO description",
        keywords: ["SEO", "keywords"],
      },
    };
    
    const seoData = extractSeoFromPost(postWithConflictingData);
    
    expect(seoData.title).toBe("SEO Title");
    expect(seoData.description).toBe("SEO description");
    expect(seoData.keywords).toEqual(["SEO", "keywords"]);
  });

  it("should use tags as keywords fallback when no SEO keywords provided", () => {
    const postWithoutSeoKeywords: PostMeta = {
      ...testPost,
      seo: {
        title: "SEO Title",
        description: "SEO description",
      },
    };
    
    const seoData = extractSeoFromPost(postWithoutSeoKeywords);
    expect(seoData.keywords).toEqual(testPost.tags);
  });
});
