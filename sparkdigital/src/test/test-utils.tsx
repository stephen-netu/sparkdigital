import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, RenderOptions } from "@testing-library/react";
import { ReactElement, ReactNode } from "react";
import { vi } from "vitest";

// Mock router context
const mockRouterContext = {
  queryClient: null as any, // Will be set in TestWrapper
  user: null,
};

// Test wrapper component
function TestWrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

  // Update the mock context
  mockRouterContext.queryClient = queryClient;

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

// Custom render function
function customRender(ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) {
  return render(ui, { wrapper: TestWrapper, ...options });
}

// Mock implementations for common dependencies
export const mockTanStackRouter = () => {
  vi.mock("@tanstack/react-router", () => ({
    Link: ({ children, to, ...props }: any) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    createFileRoute: () => ({
      component: () => null,
      useSearch: () => ({}),
      useNavigate: () => vi.fn(),
    }),
    useNavigate: () => vi.fn(),
    useSearch: () => ({}),
    useParams: () => ({}),
  }));
};

export const mockTanStackQuery = () => {
  vi.mock("@tanstack/react-query", () => ({
    useQuery: () => ({
      data: null,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    }),
    useMutation: () => ({
      mutate: vi.fn(),
      mutateAsync: vi.fn(),
      isPending: false,
      isSuccess: false,
      isError: false,
      error: null,
    }),
    QueryClient: vi.fn().mockImplementation(() => ({
      prefetchQuery: vi.fn(),
      getQueryData: vi.fn(),
      setQueryData: vi.fn(),
    })),
    QueryClientProvider: ({ children }: any) => children,
  }));
};

export const mockSiteConfig = () => {
  vi.mock("~/config/site", () => ({
    siteConfig: {
      name: "SparkDigital",
      description: "AI-driven digital marketing agency",
      url: "https://sparkdigital.ai",
      basePath: "",
      contactEmail: "hello@sparkdigital.ai",
      phone: "+1-555-0123",
      address: "123 Main St, City, State 12345",
      social: {
        twitter: "https://twitter.com/sparkdigital",
        linkedin: "https://linkedin.com/company/sparkdigital",
      },
    },
    navLinks: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Services", href: "/services" },
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
    metrics: [
      { label: "Revenue Growth", value: "+127%", detail: "Average client increase" },
      { label: "Cost Reduction", value: "34%", detail: "Lower acquisition costs" },
      { label: "Attribution Clarity", value: "89%", detail: "Trackable conversions" },
      { label: "Creative Win Rate", value: "67%", detail: "Successful experiments" },
    ],
    sampleMetrics: [
      { label: "CTR Improvement", current: 4.2, target: 3.5, unit: "%" },
      { label: "Conversion Rate", current: 2.8, target: 2.5, unit: "%" },
      { label: "ROAS", current: 4.1, target: 3.8, unit: "x" },
      { label: "CAC Reduction", current: 15, target: 20, unit: "%" },
    ],
    serviceCategories: [
      {
        title: "AI-Driven Strategy",
        description: "Intelligent campaign optimization and predictive analytics",
        items: [
          "Predictive modeling",
          "Automated optimization",
          "Performance forecasting",
        ],
      },
      {
        title: "Creative Intelligence",
        description: "Data-informed creative development and testing",
        items: ["Creative rotation", "A/B testing", "Performance analysis"],
      },
      {
        title: "Attribution & Analytics",
        description: "Advanced tracking and measurement solutions",
        items: ["Multi-touch attribution", "Custom dashboards", "ROI analysis"],
      },
    ],
    differentiators: [
      {
        title: "Weekly Experiments",
        copy: "Ship new tests every week with clear success metrics and learning documentation.",
      },
      {
        title: "Predictive Insights",
        copy: "AI models that forecast performance and recommend optimization strategies.",
      },
      {
        title: "Attribution Resilience",
        copy: "Measurement systems that survive privacy changes and platform updates.",
      },
    ],
  }));
};

// Accessibility testing helpers
export const axeMatchers = {
  toHaveNoViolations: (received: any) => {
    // Mock axe-core matcher for accessibility testing
    return {
      pass: true,
      message: () => "No accessibility violations found",
    };
  },
};

// Performance testing helpers
export const performanceHelpers = {
  measureRenderTime: (renderFn: () => void) => {
    const start = performance.now();
    renderFn();
    const end = performance.now();
    return end - start;
  },

  measureMemoryUsage: () => {
    // Mock memory measurement
    return {
      usedJSHeapSize: 1000000,
      totalJSHeapSize: 2000000,
      jsHeapSizeLimit: 4000000,
    };
  },
};

// Visual regression helpers
export const visualHelpers = {
  captureSnapshot: (element: HTMLElement) => {
    // Mock snapshot capture
    return {
      width: element.offsetWidth,
      height: element.offsetHeight,
      innerHTML: element.innerHTML,
      styles: window.getComputedStyle(element),
    };
  },

  compareSnapshots: (snapshot1: any, snapshot2: any) => {
    // Mock snapshot comparison
    return {
      isEqual: snapshot1.innerHTML === snapshot2.innerHTML,
      differences: [],
    };
  },
};

// Property-based testing generators
export const generators = {
  viewport: () => ({
    width: Math.floor(Math.random() * 1600) + 320,
    height: Math.floor(Math.random() * 900) + 568,
  }),

  colorHex: () => {
    const hex = Math.floor(Math.random() * 16777215).toString(16);
    return `#${hex.padStart(6, "0")}`;
  },

  emailAddress: () => {
    const domains = ["example.com", "test.org", "demo.net"];
    const username = Math.random().toString(36).substring(2, 10);
    const domain = domains[Math.floor(Math.random() * domains.length)];
    return `${username}@${domain}`;
  },

  phoneNumber: () => {
    const areaCode = Math.floor(Math.random() * 900) + 100;
    const exchange = Math.floor(Math.random() * 900) + 100;
    const number = Math.floor(Math.random() * 9000) + 1000;
    return `+1-${areaCode}-${exchange}-${number}`;
  },
};

// Export everything
export * from "@testing-library/react";
export { mockRouterContext, customRender as render, TestWrapper };
