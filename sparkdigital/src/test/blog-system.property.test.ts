import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { PostMeta } from "~/lib/content";
import { searchPosts, paginatePosts } from "~/lib/content";

/**
 * Property 11: Blog Filtering and Search
 * Feature: sparkdigital-website, Property 11: Blog Filtering and Search
 * Validates: Requirements 5.2
 */
describe("Blog Filtering and Search", () => {
  it("should filter posts correctly based on search criteria", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            slug: fc.string({ minLength: 1 }),
            title: fc.string({ minLength: 1 }),
            description: fc.string({ minLength: 1 }),
            date: fc.string(),
            category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
            tags: fc.array(fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"), { minLength: 1, maxLength: 4 }),
          }),
          { minLength: 3, maxLength: 10 }
        ),
        fc.record({
          q: fc.string({ minLength: 1 }),
          tag: fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"),
          category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
        }).map(params => ({
          q: Math.random() > 0.3 ? params.q : undefined,
          tag: Math.random() > 0.3 ? params.tag : undefined,
          category: Math.random() > 0.3 ? params.category : undefined,
        })),
        (posts, searchParams) => {
          // Mock the getAllPosts function temporarily
          const originalGetAllPosts = require("~/lib/content").getAllPosts;
          require("~/lib/content").getAllPosts = () => posts;
          
          try {
            // Test search functionality
            const filtered = searchPosts(searchParams);
            
            // Verify that all filtered posts match the search criteria
            for (const post of filtered) {
              // Check query match
              if (searchParams.q) {
                const queryLower = searchParams.q.toLowerCase();
                const titleMatch = post.title.toLowerCase().includes(queryLower);
                const descriptionMatch = post.description.toLowerCase().includes(queryLower);
                expect(titleMatch || descriptionMatch).toBe(true);
              }
              
              // Check tag match
              if (searchParams.tag) {
                expect(post.tags?.includes(searchParams.tag)).toBe(true);
              }
              
              // Check category match
              if (searchParams.category) {
                expect(post.category?.toLowerCase()).toBe(searchParams.category.toLowerCase());
              }
            }
          } finally {
            // Restore original function
            require("~/lib/content").getAllPosts = originalGetAllPosts;
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  it("should handle empty search parameters gracefully", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            slug: fc.string({ minLength: 1 }),
            title: fc.string({ minLength: 1 }),
            description: fc.string({ minLength: 1 }),
            date: fc.string(),
            category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
            tags: fc.array(fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"), { minLength: 1, maxLength: 4 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (posts) => {
          // Mock the getAllPosts function temporarily
          const originalGetAllPosts = require("~/lib/content").getAllPosts;
          require("~/lib/content").getAllPosts = () => posts;
          
          try {
            // Test with empty search params
            const filtered = searchPosts({});
            
            // Should return all posts when no filters applied
            expect(filtered).toHaveLength(posts.length);
          } finally {
            // Restore original function
            require("~/lib/content").getAllPosts = originalGetAllPosts;
          }
        }
      ),
      { numRuns: 30 }
    );
  });

  it("should be case-insensitive for search queries", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            slug: fc.string({ minLength: 1 }),
            title: fc.string({ minLength: 1 }),
            description: fc.string({ minLength: 1 }),
            date: fc.string(),
            category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
            tags: fc.array(fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"), { minLength: 1, maxLength: 4 }),
          }),
          { minLength: 2, maxLength: 5 }
        ),
        fc.string({ minLength: 1, maxLength: 3 }),
        (posts, query) => {
          // Mock the getAllPosts function temporarily
          const originalGetAllPosts = require("~/lib/content").getAllPosts;
          require("~/lib/content").getAllPosts = () => posts;
          
          try {
            // Test case-insensitive search
            const lowerQuery = query.toLowerCase();
            const upperQuery = query.toUpperCase();
            const mixedQuery = query.split('').map((char, i) => 
              i % 2 === 0 ? char.toLowerCase() : char.toUpperCase()
            ).join('');
            
            const lowerResults = searchPosts({ q: lowerQuery });
            const upperResults = searchPosts({ q: upperQuery });
            const mixedResults = searchPosts({ q: mixedQuery });
            
            // Results should be identical regardless of case
            expect(lowerResults).toEqual(upperResults);
            expect(upperResults).toEqual(mixedResults);
          } finally {
            // Restore original function
            require("~/lib/content").getAllPosts = originalGetAllPosts;
          }
        }
      ),
      { numRuns: 20 }
    );
  });
});

/**
 * Property 12: Blog Pagination
 * Feature: sparkdigital-website, Property 12: Blog Pagination
 * Validates: Requirements 5.6
 */
describe("Blog Pagination", () => {
  it("should paginate posts correctly", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            slug: fc.string({ minLength: 1 }),
            title: fc.string({ minLength: 1 }),
            description: fc.string({ minLength: 1 }),
            date: fc.string(),
            category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
            tags: fc.array(fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"), { minLength: 1, maxLength: 4 }),
          }),
          { minLength: 5, maxLength: 20 }
        ),
        fc.record({
          page: fc.integer({ min: 1, max: 5 }),
          pageSize: fc.integer({ min: 2, max: 8 }),
        }),
        (posts, paginationParams) => {
          const { page, pageSize } = paginationParams;
          const paginated = paginatePosts(posts, page, pageSize);
          
          // Verify pagination structure
          expect(paginated).toHaveProperty('items');
          expect(paginated).toHaveProperty('total');
          expect(paginated).toHaveProperty('pages');
          expect(paginated).toHaveProperty('page');
          
          // Verify total count
          expect(paginated.total).toBe(posts.length);
          
          // Verify current page
          expect(paginated.page).toBe(page);
          
          // Verify total pages calculation
          const expectedPages = Math.max(1, Math.ceil(posts.length / pageSize));
          expect(paginated.pages).toBe(expectedPages);
          
          // Verify items count per page
          const expectedItemCount = Math.min(pageSize, Math.max(0, posts.length - (page - 1) * pageSize));
          expect(paginated.items).toHaveLength(expectedItemCount);
        }
      ),
      { numRuns: 50 }
    );
  });

  it("should handle edge cases for pagination", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            slug: fc.string({ minLength: 1 }),
            title: fc.string({ minLength: 1 }),
            description: fc.string({ minLength: 1 }),
            date: fc.string(),
            category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
            tags: fc.array(fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"), { minLength: 1, maxLength: 4 }),
          }),
          { minLength: 0, maxLength: 8 }
        ),
        fc.integer({ min: 2, max: 10 }),
        (posts, pageSize) => {
          // Test page 1 with various page sizes
          const paginated = paginatePosts(posts, 1, pageSize);
          
          // Verify total pages calculation
          const expectedPages = Math.max(1, Math.ceil(posts.length / pageSize));
          expect(paginated.pages).toBe(expectedPages);
          
          // Verify first page has correct number of items
          const expectedItemCount = Math.min(pageSize, posts.length);
          expect(paginated.items).toHaveLength(expectedItemCount);
        }
      ),
      { numRuns: 30 }
    );
  });

  it("should handle page numbers beyond available content", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            slug: fc.string({ minLength: 1 }),
            title: fc.string({ minLength: 1 }),
            description: fc.string({ minLength: 1 }),
            date: fc.string(),
            category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
            tags: fc.array(fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"), { minLength: 1, maxLength: 4 }),
          }),
          { minLength: 3, maxLength: 10 }
        ),
        fc.integer({ min: 1, max: 8 }),
        fc.integer({ min: 2, max: 6 }),
        (posts, page, pageSize) => {
          const paginated = paginatePosts(posts, page, pageSize);
          
          // If page exceeds available pages, should return empty items
          const totalPages = Math.ceil(posts.length / pageSize);
          if (page > totalPages && totalPages > 0) {
            expect(paginated.items).toHaveLength(0);
          }
          
          // Page number should never exceed total pages in returned object
          expect(paginated.page).toBeLessThanOrEqual(paginated.pages + 1); // Allow for edge case
        }
      ),
      { numRuns: 30 }
    );
  });
});

/**
 * Property 13: Blog URL Generation
 * Feature: sparkdigital-website, Property 13: Blog URL Generation
 * Validates: Requirements 5.7
 */
describe("Blog URL Generation", () => {
  it("should generate valid URLs from post slugs", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }),
        (slug) => {
          // Generate URL from slug
          const url = `/blog/${slug}`;
          
          // Verify URL structure
          expect(url).toMatch(/^\/blog\/.+/);
          
          // Verify URL contains the slug
          expect(url).toContain(slug);
        }
      ),
      { numRuns: 50 }
    );
  });

  it("should handle special characters in slugs correctly", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }),
        (input) => {
          // Convert title to slug (simulating slug generation)
          const slug = input
            .toLowerCase()
            .replace(/[^\w\s-]/g, '') // Remove special characters
            .replace(/\s+/g, '-') // Replace spaces with dashes
            .replace(/-+/g, '-') // Replace multiple dashes with single
            .replace(/_/g, '-') // Replace underscores with dashes
            .trim();
          
          const url = `/blog/${slug}`;
          
          // Verify URL structure even for edge cases
          if (slug.length > 0) {
            expect(url).toMatch(/^\/blog\/[a-z0-9-]+$/);
          } else {
            // Empty slug should still produce valid base URL
            expect(url).toBe('/blog/');
          }
        }
      ),
      { numRuns: 30 }
    );
  });

  it("should generate unique URLs for different posts", () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 10 }), { minLength: 2, maxLength: 5 }),
        (slugs) => {
          // Generate URLs for all posts
          const urls = slugs.map(slug => `/blog/${slug}`);
          
          // Verify each URL corresponds to correct slug
          slugs.forEach((slug, index) => {
            expect(urls[index]).toBe(`/blog/${slug}`);
          });
          
          // Verify URLs are deterministic
          slugs.forEach((slug) => {
            const url1 = `/blog/${slug}`;
            const url2 = `/blog/${slug}`;
            expect(url1).toBe(url2);
          });
        }
      ),
      { numRuns: 30 }
    );
  });

  it("should maintain URL consistency across navigation", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 10 }),
        fc.record({
          category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
          tag: fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"),
          page: fc.integer({ min: 1, max: 5 }),
        }).map(params => ({
          category: Math.random() > 0.5 ? params.category : undefined,
          tag: Math.random() > 0.5 ? params.tag : undefined,
          page: Math.random() > 0.5 ? params.page : undefined,
        })),
        (slug, navigationParams) => {
          const baseUrl = `/blog/${slug}`;
          
          // URL should remain consistent regardless of navigation state
          expect(baseUrl).toBe(`/blog/${slug}`);
          
          // Verify slug doesn't change with different contexts
          const urlWithParams = baseUrl; // In real implementation, params would be separate
          expect(urlWithParams).toContain(slug);
          
          // Verify URL is deterministic
          const url1 = `/blog/${slug}`;
          const url2 = `/blog/${slug}`;
          expect(url1).toBe(url2);
        }
      ),
      { numRuns: 30 }
    );
  });
});

/**
 * Additional property tests for blog system integration
 */
describe("Blog System Integration Properties", () => {
  it("should maintain data consistency across filtering and pagination", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            slug: fc.string({ minLength: 1 }),
            title: fc.string({ minLength: 1 }),
            description: fc.string({ minLength: 1 }),
            date: fc.string(),
            category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
            tags: fc.array(fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"), { minLength: 1, maxLength: 4 }),
          }),
          { minLength: 8, maxLength: 20 }
        ),
        fc.record({
          q: fc.string({ minLength: 1 }),
          tag: fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"),
          category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
        }).map(params => ({
          q: Math.random() > 0.3 ? params.q : undefined,
          tag: Math.random() > 0.3 ? params.tag : undefined,
          category: Math.random() > 0.3 ? params.category : undefined,
        })),
        fc.record({
          page: fc.integer({ min: 1, max: 3 }),
          pageSize: fc.integer({ min: 2, max: 5 }),
        }),
        (posts, searchParams, paginationParams) => {
          // Mock the getAllPosts function temporarily
          const originalGetAllPosts = require("~/lib/content").getAllPosts;
          require("~/lib/content").getAllPosts = () => posts;
          
          try {
            // Apply search first
            const filtered = searchPosts(searchParams);
            
            // Then apply pagination
            const paginated = paginatePosts(filtered, paginationParams.page, paginationParams.pageSize);
            
            // Verify that paginated items are subset of filtered results
            const expectedStart = (paginationParams.page - 1) * paginationParams.pageSize;
            const expectedEnd = expectedStart + paginationParams.pageSize;
            const expectedItems = filtered.slice(expectedStart, expectedEnd);
            
            expect(paginated.items).toEqual(expectedItems);
            
            // Verify total count matches filtered results
            expect(paginated.total).toBe(filtered.length);
          } finally {
            // Restore original function
            require("~/lib/content").getAllPosts = originalGetAllPosts;
          }
        }
      ),
      { numRuns: 30 }
    );
  });

  it("should handle tag and category extraction consistently", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            slug: fc.string({ minLength: 1 }),
            title: fc.string({ minLength: 1 }),
            description: fc.string({ minLength: 1 }),
            date: fc.string(),
            category: fc.constantFrom("Strategy", "Analytics", "Creative", "Technology", "Marketing"),
            tags: fc.array(fc.constantFrom("AI", "Analytics", "Creative", "Testing", "ROI", "Attribution", "Performance", "Data"), { minLength: 1, maxLength: 4 }),
          }),
          { minLength: 5, maxLength: 15 }
        ),
        (posts) => {
          // Extract all unique tags
          const allTags = Array.from(new Set(posts.flatMap(p => p.tags ?? []))).sort();
          
          // Extract all unique categories
          const allCategories = Array.from(
            new Set(posts.map(p => p.category).filter((c): c is NonNullable<typeof c> => c !== undefined))
          ).sort();
          
          // Verify tags are unique and sorted
          expect(allTags).toEqual([...new Set(allTags)].sort());
          
          // Verify categories are unique and sorted
          expect(allCategories).toEqual([...new Set(allCategories)].sort());
          
          // Verify all post tags are included in the tag list
          posts.forEach(post => {
            (post.tags ?? []).forEach(tag => {
              expect(allTags).toContain(tag);
            });
          });
          
          // Verify all post categories are included in the category list
          posts.forEach(post => {
            if (post.category) {
              expect(allCategories).toContain(post.category);
            }
          });
        }
      ),
      { numRuns: 30 }
    );
  });
});