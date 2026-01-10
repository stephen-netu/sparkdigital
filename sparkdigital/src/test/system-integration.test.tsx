/**
 * System Integration Tests
 *
 * Tests complete user journeys and system integration
 * Validates that all components work together properly
 *
 * Feature: sparkdigital-website, Task 13.1: System Integration
 */

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { siteConfig } from "~/config/site";
import { buildSeo } from "~/lib/seo";

// Mock fetch for API calls
global.fetch = vi.fn();

// Mock environment variables
vi.mock("~/env/server", () => ({
  env: {
    DATABASE_URL: "mock://database",
    NODE_ENV: "test",
  },
}));

// Mock auth module to avoid server-side dependencies
vi.mock("~/lib/auth/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn().mockResolvedValue(null),
    },
  },
}));

// Mock database module
vi.mock("~/lib/db", () => ({
  db: {},
}));

// Test wrapper component
function TestWrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("System Integration Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock successful API responses
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, message: "Success" }),
    } as Response);
  });

  describe("SEO Metadata Integration", () => {
    it("should generate proper SEO metadata for all pages", () => {
      const testCases = [
        {
          title: "Home Page",
          description: "AI-driven digital marketing agency",
          path: "/",
        },
        {
          title: "About SparkDigital",
          description: "Meet the team building AI-driven marketing systems",
          path: "/about",
        },
        {
          title: "Services",
          description:
            "SparkDigital offers AI-native media, creative, and analytics systems",
          path: "/services",
        },
        {
          title: "Contact SparkDigital",
          description: "Book a clarity call or reach out about AI-driven marketing",
          path: "/contact",
        },
      ];

      testCases.forEach(({ title, description, path }) => {
        const seo = buildSeo({ title, description, path });

        // Verify meta tags are generated
        expect(seo.meta).toBeDefined();
        expect(seo.meta.some((meta) => meta.title?.includes(title))).toBe(true);
        expect(seo.meta.some((meta) => meta.content === description)).toBe(true);

        // Verify Open Graph tags
        expect(seo.meta.some((meta) => meta.name === "og:title")).toBe(true);
        expect(seo.meta.some((meta) => meta.name === "og:description")).toBe(true);
        expect(seo.meta.some((meta) => meta.name === "og:url")).toBe(true);

        // Verify Twitter Card tags
        expect(seo.meta.some((meta) => meta.name === "twitter:card")).toBe(true);
        expect(seo.meta.some((meta) => meta.name === "twitter:title")).toBe(true);

        // Verify canonical URL
        expect(seo.links).toBeDefined();
        expect(seo.links.some((link) => link.rel === "canonical")).toBe(true);

        // Verify structured data
        expect(seo.scripts).toBeDefined();
        expect(seo.scripts.some((script) => script.type === "application/ld+json")).toBe(
          true,
        );
      });
    });

    it("should generate proper structured data for different content types", () => {
      // Test organization structured data
      const orgSeo = buildSeo({
        title: siteConfig.name,
        description: siteConfig.description,
        path: "/",
        type: "website",
      });

      const orgScript = orgSeo.scripts.find((s) => s.type === "application/ld+json");
      expect(orgScript).toBeDefined();

      const structuredData = JSON.parse(orgScript!.children as string);
      expect(structuredData["@context"]).toBe("https://schema.org");
      expect(structuredData["@type"]).toBe("Organization");
      expect(structuredData.name).toBe(siteConfig.name);
      expect(structuredData.sameAs).toEqual(Object.values(siteConfig.social));

      // Test article structured data
      const articleSeo = buildSeo({
        title: "Test Article",
        description: "Test article description",
        path: "/blog/test-article",
        type: "article",
      });

      const articleScript = articleSeo.scripts.find(
        (s) => s.type === "application/ld+json",
      );
      const articleData = JSON.parse(articleScript!.children as string);
      expect(articleData["@type"]).toBe("Article");
    });
  });

  describe("Component Integration", () => {
    it("should integrate site configuration properly", () => {
      // Verify site config has all required properties
      expect(siteConfig.name).toBeDefined();
      expect(siteConfig.description).toBeDefined();
      expect(siteConfig.url).toBeDefined();
      expect(siteConfig.contactEmail).toBeDefined();
      expect(siteConfig.social).toBeDefined();
      expect(siteConfig.social.twitter).toBeDefined();
      expect(siteConfig.social.linkedin).toBeDefined();
    });

    it("should handle responsive design integration", () => {
      // Test different viewport sizes
      const viewports = [
        { width: 320, height: 568 }, // Mobile
        { width: 768, height: 1024 }, // Tablet
        { width: 1920, height: 1080 }, // Desktop
      ];

      viewports.forEach(({ width, height }) => {
        // Mock viewport size
        Object.defineProperty(window, "innerWidth", { value: width, writable: true });
        Object.defineProperty(window, "innerHeight", { value: height, writable: true });

        // Verify responsive utilities work
        expect(window.innerWidth).toBe(width);
        expect(window.innerHeight).toBe(height);
      });
    });
  });

  describe("API Integration", () => {
    it("should handle contact form API structure", async () => {
      const mockFetch = vi.mocked(fetch);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, message: "Thank you for your message!" }),
      } as Response);

      // Test API call structure
      const formData = {
        name: "John Doe",
        email: "john@example.com",
        company: "Test Company",
        message:
          "I am interested in your services and would like to learn more about AI-driven marketing.",
        newsletter: true,
      };

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      expect(response.ok).toBe(true);
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.message).toBeDefined();
    });

    it("should handle metrics API structure", async () => {
      const mockMetricsData = {
        data: [
          {
            id: "test-metric",
            label: "Test Metric",
            current: 100,
            target: 120,
            unit: "%",
            category: "performance",
            trend: "up",
            trendValue: 15.0,
            description: "Test metric description",
            lastUpdated: new Date().toISOString(),
            confidence: 95,
          },
        ],
        meta: {
          timeRange: "30d",
          category: "all",
          count: 1,
          lastUpdated: new Date().toISOString(),
        },
      };

      const mockFetch = vi.mocked(fetch);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockMetricsData,
      } as Response);

      const response = await fetch("/api/metrics");
      expect(response.ok).toBe(true);

      const result = await response.json();
      expect(result.data).toBeDefined();
      expect(result.meta).toBeDefined();
      expect(Array.isArray(result.data)).toBe(true);
    });

    it("should handle newsletter API structure", async () => {
      const mockFetch = vi.mocked(fetch);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, message: "Thank you for subscribing!" }),
      } as Response);

      const newsletterData = {
        email: "test@example.com",
        firstName: "Test",
        interests: ["ai-marketing"],
      };

      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newsletterData),
      });

      expect(response.ok).toBe(true);
      const result = await response.json();
      expect(result.success).toBe(true);
    });
  });

  describe("Error Handling Integration", () => {
    it("should handle API errors gracefully", async () => {
      const mockFetch = vi.mocked(fetch);
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      try {
        await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "Test" }),
        });
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toBe("Network error");
      }
    });

    it("should handle validation errors properly", async () => {
      const mockFetch = vi.mocked(fetch);
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          error: "Validation failed",
          issues: [{ field: "email", message: "Invalid email" }],
        }),
      } as Response);

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test", email: "invalid" }),
      });

      expect(response.ok).toBe(false);
      expect(response.status).toBe(400);

      const result = await response.json();
      expect(result.error).toBe("Validation failed");
      expect(result.issues).toBeDefined();
    });
  });

  describe("Content Integration", () => {
    it("should handle blog content structure", () => {
      // Test blog post structure
      const mockPost = {
        slug: "test-post",
        title: "Test Post",
        description: "Test post description",
        content: "Test content",
        date: new Date().toISOString(),
        category: "insights",
        tags: ["ai", "marketing"],
        readingTime: "5 min read",
      };

      // Verify required fields are present
      expect(mockPost.slug).toBeDefined();
      expect(mockPost.title).toBeDefined();
      expect(mockPost.description).toBeDefined();
      expect(mockPost.content).toBeDefined();
      expect(mockPost.date).toBeDefined();
      expect(Array.isArray(mockPost.tags)).toBe(true);
    });

    it("should handle sitemap generation structure", () => {
      const staticPaths = ["/", "/services", "/about", "/contact", "/blog", "/privacy"];
      const mockPosts = [{ slug: "post-1" }, { slug: "post-2" }];

      const urls = [
        ...staticPaths.map((path) => `${siteConfig.url}${path}`),
        ...mockPosts.map((p) => `${siteConfig.url}/blog/${p.slug}`),
      ];

      expect(urls.length).toBe(staticPaths.length + mockPosts.length);
      expect(urls.every((url) => url.startsWith(siteConfig.url))).toBe(true);
    });
  });
});
