import { describe, expect, it } from "vitest";
import {
  calculateReadingTime,
  generateContentExcerpt,
  getContentStyleClasses,
} from "../lib/content-styles";

describe("Content Styling System", () => {
  describe("getContentStyleClasses", () => {
    it("should return base prose classes for default content type", () => {
      const classes = getContentStyleClasses({ contentType: "default" });
      expect(classes).toContain("prose");
      expect(classes).toContain("max-w-4xl");
      expect(classes).toContain("space-y-6");
    });

    it("should include content type specific classes", () => {
      const blogClasses = getContentStyleClasses({ contentType: "blog" });
      expect(blogClasses).toContain("prose");

      const caseStudyClasses = getContentStyleClasses({ contentType: "case-study" });
      expect(caseStudyClasses).toContain("prose");

      const serviceClasses = getContentStyleClasses({ contentType: "service" });
      expect(serviceClasses).toContain("prose");
    });

    it("should apply max width and spacing options", () => {
      const classes = getContentStyleClasses({
        contentType: "default",
        maxWidth: "xl",
        spacing: "relaxed",
      });
      expect(classes).toContain("max-w-5xl");
      expect(classes).toContain("space-y-8");
    });
  });

  describe("generateContentExcerpt", () => {
    it("should generate excerpt from content", () => {
      const content =
        "This is a test content with multiple sentences. This should be truncated properly.";
      const excerpt = generateContentExcerpt(content, 50);
      expect(excerpt).toBe("This is a test content with multiple sentences. Th...");
      expect(excerpt.length).toBeLessThanOrEqual(53); // 50 + '...'
    });

    it("should remove markdown formatting", () => {
      const content = "# Header\n\nThis is **bold** text with [link](url) and `code`.";
      const excerpt = generateContentExcerpt(content, 100);
      expect(excerpt).not.toContain("#");
      expect(excerpt).not.toContain("**");
      expect(excerpt).not.toContain("[");
      expect(excerpt).not.toContain("`");
      expect(excerpt).toContain("This is bold text with  and .");
    });

    it("should not add ellipsis for short content", () => {
      const content = "Short content";
      const excerpt = generateContentExcerpt(content, 100);
      expect(excerpt).toBe("Short content");
      expect(excerpt).not.toContain("...");
    });
  });

  describe("calculateReadingTime", () => {
    it("should calculate reading time correctly", () => {
      const content = Array(200).fill("word").join(" "); // 200 words
      const readingTime = calculateReadingTime(content, 200);
      expect(readingTime).toBe("1 min read");
    });

    it("should round up reading time", () => {
      const content = Array(250).fill("word").join(" "); // 250 words
      const readingTime = calculateReadingTime(content, 200);
      expect(readingTime).toBe("2 min read");
    });

    it("should handle empty content", () => {
      const readingTime = calculateReadingTime("", 200);
      expect(readingTime).toBe("1 min read"); // Math.max(1, Math.ceil(0/200))
    });
  });
});
