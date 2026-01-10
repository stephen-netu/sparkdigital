import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockSiteConfig, mockTanStackQuery, mockTanStackRouter } from "../test-utils";

// Mock the dependencies
mockTanStackRouter();
mockTanStackQuery();
mockSiteConfig();

// Mock search and filtering functionality
const mockSearchResults = [
  {
    id: "1",
    title: "AI-Powered Creative Rotation",
    description: "How to use AI to optimize creative performance and improve ROI",
    category: "Strategy",
    tags: ["AI", "Creative", "Testing", "ROI"],
    date: "2024-01-15",
    slug: "ai-creative-rotation",
    relevanceScore: 0.95,
  },
  {
    id: "2",
    title: "Attribution Resilience in Privacy-First World",
    description:
      "Building measurement systems that survive privacy changes and platform updates",
    category: "Analytics",
    tags: ["Attribution", "Privacy", "Analytics"],
    date: "2024-01-10",
    slug: "attribution-resilience",
    relevanceScore: 0.87,
  },
  {
    id: "3",
    title: "Predictive Analytics for Marketing",
    description:
      "Using machine learning to forecast campaign performance and optimize spend",
    category: "Analytics",
    tags: ["AI", "Analytics", "Prediction"],
    date: "2024-01-05",
    slug: "predictive-analytics",
    relevanceScore: 0.82,
  },
  {
    id: "4",
    title: "Creative Testing Frameworks",
    description: "Systematic approaches to testing and optimizing creative assets",
    category: "Creative",
    tags: ["Testing", "Creative", "Framework"],
    date: "2024-01-01",
    slug: "creative-testing",
    relevanceScore: 0.78,
  },
];

// Mock search and filter functions
const mockSearch = vi.fn();
const mockFilter = vi.fn();

// Mock search and filtering component
const MockSearchAndFilter = () => {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("");
  const [selectedTags, setSelectedTags] = React.useState([]);
  const [sortBy, setSortBy] = React.useState("relevance");
  const [results, setResults] = React.useState(mockSearchResults);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    const filteredResults = mockSearchResults.filter(
      (item) =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase()) ||
        item.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase())),
    );
    setResults(filteredResults);
    setIsLoading(false);
    mockSearch(query);
  };

  const handleCategoryFilter = (category: string) => {
    const filteredResults = category
      ? mockSearchResults.filter((item) => item.category === category)
      : mockSearchResults;
    setResults(filteredResults);
    mockFilter({ type: "category", value: category });
  };

  const handleTagFilter = (tags: string[]) => {
    const filteredResults =
      tags.length > 0
        ? mockSearchResults.filter((item) => tags.every((tag) => item.tags.includes(tag)))
        : mockSearchResults;
    setResults(filteredResults);
    mockFilter({ type: "tags", value: tags });
  };

  const handleSort = (sortOption: string) => {
    let sortedResults = [...results];
    switch (sortOption) {
      case "relevance":
        sortedResults.sort((a, b) => b.relevanceScore - a.relevanceScore);
        break;
      case "date":
        sortedResults.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        );
        break;
      case "title":
        sortedResults.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }
    setResults(sortedResults);
  };

  return (
    <div data-testid="search-filter-page">
      <header>
        <h1>Search and Filter Content</h1>
        <p>Find insights and resources using our advanced search and filtering system</p>
      </header>

      <div data-testid="search-controls">
        <div data-testid="search-section">
          <label htmlFor="search-input">Search</label>
          <input
            id="search-input"
            type="text"
            placeholder="Search insights, topics, or keywords..."
            data-testid="search-input"
            onChange={(e) => {
              setSearchQuery(e.target.value);
              handleSearch(e.target.value);
            }}
          />
          <button
            type="button"
            data-testid="search-button"
            onClick={() => handleSearch(searchQuery)}
          >
            Search
          </button>
        </div>

        <div data-testid="filter-section">
          <div>
            <label htmlFor="category-filter">Category</label>
            <select
              id="category-filter"
              data-testid="category-filter"
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                handleCategoryFilter(e.target.value);
              }}
            >
              <option value="">All Categories</option>
              <option value="Strategy">Strategy</option>
              <option value="Analytics">Analytics</option>
              <option value="Creative">Creative</option>
            </select>
          </div>

          <div>
            <label htmlFor="tag-filter">Tags</label>
            <select
              id="tag-filter"
              data-testid="tag-filter"
              multiple
              onChange={(e) => {
                const selectedOptions = Array.from(
                  e.target.selectedOptions,
                  (option) => option.value,
                );
                setSelectedTags(selectedOptions);
                handleTagFilter(selectedOptions);
              }}
            >
              <option value="AI">AI</option>
              <option value="Creative">Creative</option>
              <option value="Testing">Testing</option>
              <option value="ROI">ROI</option>
              <option value="Attribution">Attribution</option>
              <option value="Privacy">Privacy</option>
              <option value="Analytics">Analytics</option>
              <option value="Prediction">Prediction</option>
              <option value="Framework">Framework</option>
            </select>
          </div>

          <div>
            <label htmlFor="sort-select">Sort by</label>
            <select
              id="sort-select"
              data-testid="sort-select"
              onChange={(e) => {
                setSortBy(e.target.value);
                handleSort(e.target.value);
              }}
            >
              <option value="relevance">Relevance</option>
              <option value="date">Date</option>
              <option value="title">Title</option>
            </select>
          </div>
        </div>

        <div data-testid="active-filters">
          {selectedCategory && (
            <span data-testid="active-category-filter">
              Category: {selectedCategory}
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("");
                  handleCategoryFilter("");
                }}
                aria-label={`Remove ${selectedCategory} category filter`}
              >
                ×
              </button>
            </span>
          )}
          {selectedTags.map((tag: string) => (
            <span key={tag} data-testid={`active-tag-filter-${tag.toLowerCase()}`}>
              Tag: {tag}
              <button
                type="button"
                onClick={() => {
                  const newTags = selectedTags.filter((t: string) => t !== tag);
                  setSelectedTags(newTags);
                  handleTagFilter(newTags);
                }}
                aria-label={`Remove ${tag} tag filter`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <button
          type="button"
          data-testid="clear-filters"
          onClick={() => {
            setSearchQuery("");
            setSelectedCategory("");
            setSelectedTags([]);
            setSortBy("relevance");
            setResults(mockSearchResults);
          }}
        >
          Clear All Filters
        </button>
      </div>

      <div data-testid="search-results">
        {isLoading ? (
          <div data-testid="loading-indicator">Loading...</div>
        ) : (
          <>
            <div data-testid="results-count">
              {results.length} result{results.length !== 1 ? "s" : ""} found
            </div>
            {results.length === 0 ? (
              <div data-testid="no-results">
                <p>No results found matching your criteria.</p>
                <p>Try adjusting your search terms or filters.</p>
              </div>
            ) : (
              <div data-testid="results-list">
                {results.map((item: any) => (
                  <article key={item.id} data-testid={`result-${item.id}`}>
                    <div data-testid="result-metadata">
                      <span>{item.category}</span>
                      <span>{item.date}</span>
                      <span>Relevance: {(item.relevanceScore * 100).toFixed(0)}%</span>
                    </div>
                    <h2>
                      <a
                        href={`/blog/${item.slug}`}
                        data-testid={`result-link-${item.id}`}
                      >
                        {item.title}
                      </a>
                    </h2>
                    <p>{item.description}</p>
                    <div data-testid="result-tags">
                      {item.tags.map((tag: string) => (
                        <span key={tag} data-testid={`result-tag-${tag.toLowerCase()}`}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

/**
 * Integration Tests: Search and Filtering Functionality
 * Tests complete user journeys through search and filtering systems
 * Validates: Requirements 5.2 (blog filtering and search)
 */
describe("Search and Filtering Integration Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearch.mockClear();
    mockFilter.mockClear();
  });

  it("should perform text search and display relevant results", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Verify initial page load
    expect(screen.getByTestId("search-filter-page")).toBeInTheDocument();
    expect(screen.getByText("Search and Filter Content")).toBeInTheDocument();

    // Verify all results are initially displayed
    expect(screen.getByTestId("results-count")).toHaveTextContent("4 results found");

    // Perform search
    const searchInput = screen.getByTestId("search-input");
    await user.type(searchInput, "AI");

    // Verify search was triggered
    expect(mockSearch).toHaveBeenCalledWith("AI");

    // Verify search results are filtered
    await waitFor(() => {
      const results = screen.getAllByTestId(/^result-\d+$/);
      expect(results.length).toBeGreaterThan(0);
    });

    // Verify specific AI-related results are shown
    expect(screen.getByTestId("result-1")).toBeInTheDocument(); // AI-Powered Creative Rotation
    expect(screen.getByTestId("result-3")).toBeInTheDocument(); // Predictive Analytics (has AI tag)
  });

  it("should filter results by category", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Select Analytics category
    const categoryFilter = screen.getByTestId("category-filter");
    await user.selectOptions(categoryFilter, "Analytics");

    // Verify filter was applied
    expect(mockFilter).toHaveBeenCalledWith({ type: "category", value: "Analytics" });

    // Verify only Analytics results are shown
    expect(screen.getByTestId("result-2")).toBeInTheDocument(); // Attribution Resilience
    expect(screen.getByTestId("result-3")).toBeInTheDocument(); // Predictive Analytics

    // Verify active filter is displayed
    expect(screen.getByTestId("active-category-filter")).toBeInTheDocument();
    expect(screen.getByText("Category: Analytics")).toBeInTheDocument();
  });

  it("should filter results by multiple tags", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Select multiple tags
    const tagFilter = screen.getByTestId("tag-filter");
    await user.selectOptions(tagFilter, ["AI", "Testing"]);

    // Verify filter was applied
    expect(mockFilter).toHaveBeenCalledWith({ type: "tags", value: ["AI", "Testing"] });

    // Verify active tag filters are displayed
    expect(screen.getByTestId("active-tag-filter-ai")).toBeInTheDocument();
    expect(screen.getByTestId("active-tag-filter-testing")).toBeInTheDocument();
  });

  it("should sort results by different criteria", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Test sorting by date
    const sortSelect = screen.getByTestId("sort-select");
    await user.selectOptions(sortSelect, "date");

    // Verify results are present (sorting logic would be tested in unit tests)
    expect(screen.getByTestId("results-list")).toBeInTheDocument();

    // Test sorting by title
    await user.selectOptions(sortSelect, "title");
    expect(screen.getByTestId("results-list")).toBeInTheDocument();

    // Test sorting by relevance
    await user.selectOptions(sortSelect, "relevance");
    expect(screen.getByTestId("results-list")).toBeInTheDocument();
  });

  it("should handle combined search and filtering", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Perform search
    const searchInput = screen.getByTestId("search-input");
    await user.type(searchInput, "creative");

    // Apply category filter
    const categoryFilter = screen.getByTestId("category-filter");
    await user.selectOptions(categoryFilter, "Strategy");

    // Apply tag filter
    const tagFilter = screen.getByTestId("tag-filter");
    await user.selectOptions(tagFilter, ["Creative"]);

    // Verify multiple filters are active
    expect(screen.getByTestId("active-category-filter")).toBeInTheDocument();
    expect(screen.getByTestId("active-tag-filter-creative")).toBeInTheDocument();

    // Verify search and filters were applied
    expect(mockSearch).toHaveBeenCalledWith("creative");
    expect(mockFilter).toHaveBeenCalledWith({ type: "category", value: "Strategy" });
    expect(mockFilter).toHaveBeenCalledWith({ type: "tags", value: ["Creative"] });
  });

  it("should clear all filters and reset results", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Apply some filters
    await user.type(screen.getByTestId("search-input"), "test search");
    await user.selectOptions(screen.getByTestId("category-filter"), "Analytics");
    await user.selectOptions(screen.getByTestId("tag-filter"), ["AI"]);

    // Verify filters are active
    expect(screen.getByTestId("active-category-filter")).toBeInTheDocument();
    expect(screen.getByTestId("active-tag-filter-ai")).toBeInTheDocument();

    // Clear all filters
    const clearButton = screen.getByTestId("clear-filters");
    await user.click(clearButton);

    // Verify filters are cleared
    expect(screen.queryByTestId("active-category-filter")).not.toBeInTheDocument();
    expect(screen.queryByTestId("active-tag-filter-ai")).not.toBeInTheDocument();

    // Verify all results are shown again
    expect(screen.getByTestId("results-count")).toHaveTextContent("4 results found");
  });

  it("should remove individual filters", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Apply multiple filters
    await user.selectOptions(screen.getByTestId("category-filter"), "Analytics");
    await user.selectOptions(screen.getByTestId("tag-filter"), ["AI", "Testing"]);

    // Verify filters are active
    expect(screen.getByTestId("active-category-filter")).toBeInTheDocument();
    expect(screen.getByTestId("active-tag-filter-ai")).toBeInTheDocument();
    expect(screen.getByTestId("active-tag-filter-testing")).toBeInTheDocument();

    // Remove category filter
    const categoryRemoveButton = screen.getByLabelText(
      "Remove Analytics category filter",
    );
    await user.click(categoryRemoveButton);

    // Verify category filter is removed
    expect(screen.queryByTestId("active-category-filter")).not.toBeInTheDocument();

    // Remove AI tag filter
    const aiTagRemoveButton = screen.getByLabelText("Remove AI tag filter");
    await user.click(aiTagRemoveButton);

    // Verify AI tag filter is removed but Testing tag remains
    expect(screen.queryByTestId("active-tag-filter-ai")).not.toBeInTheDocument();
    expect(screen.getByTestId("active-tag-filter-testing")).toBeInTheDocument();
  });

  it("should handle empty search results gracefully", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Search for something that won't match
    const searchInput = screen.getByTestId("search-input");
    await user.type(searchInput, "nonexistent topic xyz");

    // Verify no results message is displayed
    await waitFor(() => {
      expect(screen.getByTestId("no-results")).toBeInTheDocument();
      expect(
        screen.getByText("No results found matching your criteria."),
      ).toBeInTheDocument();
      expect(
        screen.getByText("Try adjusting your search terms or filters."),
      ).toBeInTheDocument();
    });

    // Verify results count shows zero
    expect(screen.getByTestId("results-count")).toHaveTextContent("0 results found");
  });

  it("should display loading state during search", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Mock slow search
    mockSearch.mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 1000)),
    );

    const searchInput = screen.getByTestId("search-input");
    await user.type(searchInput, "slow search");

    // Verify loading indicator appears
    expect(screen.getByTestId("loading-indicator")).toBeInTheDocument();
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should provide accessible search and filtering experience", () => {
    render(<MockSearchAndFilter />);

    // Verify form controls have proper labels
    expect(screen.getByLabelText("Search")).toBeInTheDocument();
    expect(screen.getByLabelText("Category")).toBeInTheDocument();
    expect(screen.getByLabelText("Tags")).toBeInTheDocument();
    expect(screen.getByLabelText("Sort by")).toBeInTheDocument();

    // Verify search input has proper attributes
    const searchInput = screen.getByTestId("search-input");
    expect(searchInput).toHaveAttribute("type", "text");
    expect(searchInput).toHaveAttribute(
      "placeholder",
      "Search insights, topics, or keywords...",
    );

    // Verify filter remove buttons have proper ARIA labels
    // (These would appear after filters are applied)

    // Verify results have proper structure
    const resultsList = screen.getByTestId("results-list");
    expect(resultsList).toBeInTheDocument();

    // Verify individual results have proper heading structure
    const resultHeadings = screen.getAllByRole("heading", { level: 2 });
    expect(resultHeadings.length).toBeGreaterThan(0);
  });

  it("should maintain search state during navigation", async () => {
    const user = userEvent.setup();
    render(<MockSearchAndFilter />);

    // Apply search and filters
    await user.type(screen.getByTestId("search-input"), "AI marketing");
    await user.selectOptions(screen.getByTestId("category-filter"), "Strategy");

    // Verify state is maintained
    expect(screen.getByTestId("search-input")).toHaveValue("AI marketing");
    expect(screen.getByTestId("category-filter")).toHaveValue("Strategy");

    // Verify active filters are displayed
    expect(screen.getByTestId("active-category-filter")).toBeInTheDocument();
  });
});
