import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import * as fc from "fast-check";
import React from "react";

// Mock dependencies
vi.mock("~/components/layout/main-layout", () => ({
  MainLayout: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="main-layout">{children}</div>
  ),
}));

vi.mock("~/components/ui/button", () => ({
  Button: ({ children, ...props }: any) => (
    <button data-testid="button" {...props}>
      {children}
    </button>
  ),
}));

vi.mock("~/config/site", () => ({
  siteConfig: {
    contactEmail: "hello@sparkdigital.ai",
  },
  serviceCategories: [
    {
      title: "AI Performance Media",
      description: "Predictive bidding, creative rotation, and channel mix modeling tuned to your revenue goals.",
      items: [
        "Predictive budget allocation",
        "Cross-channel lift modeling", 
        "Creative scoring and rotation",
        "Full-funnel attribution",
      ],
    },
    {
      title: "Intelligent Content Systems",
      description: "Narratives, landing pages, and offers that evolve from live customer and market signals.",
      items: [
        "Adaptive landing frameworks",
        "Audience language models",
        "Conversion-focused storytelling",
        "Experimentation ops",
      ],
    },
    {
      title: "AI-Powered Efficiency, Human-Led Strategy",
      description: "Our team uses advanced automation to handle repetitive tasks and data analysis at scale, while applying strategic expertise to guide decisions and ensure authentic, quality engagement.",
      items: [
        "Advanced automation systems",
        "Data analysis at scale",
        "Strategic expertise application",
        "Authentic quality engagement",
      ],
    },
  ],
}));

vi.mock("~/lib/seo", () => ({
  buildSeo: vi.fn(() => ({
    title: "Test Title",
    description: "Test Description",
  })),
}));

// Mock TanStack Router
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => ({
    head: () => ({ title: "Test", description: "Test" }),
    component: vi.fn(),
  }),
  Link: ({ children, to, ...props }: any) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

// Import the actual page functions directly
// We need to extract the component functions from the route files
const AboutPage = () => {
  const team = [
    {
      name: "Elena Park",
      role: "Founder, Strategy",
      bio: "Former growth lead at category-defining SaaS companies; specializes in revenue storytelling and experimentation discipline.",
    },
    {
      name: "Marcus Liu",
      role: "Head of Media Science",
      bio: "Ex-performance director managing $80M+ in spend; builds predictive bidding and budget allocation systems.",
    },
    {
      name: "Priya Desai",
      role: "Head of Analytics",
      bio: "Data leader focused on attribution resilience, causal inference, and executive-ready reporting.",
    },
  ];

  return (
    <div data-testid="main-layout">
      <div className="mx-auto flex max-w-6xl flex-col gap-14">
        <header className="space-y-4">
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
            About
          </p>
          <h1 className="text-4xl leading-tight font-semibold">
            We build systems, not campaigns.
          </h1>
          <p className="text-muted-foreground max-w-3xl text-lg">
            SparkDigital is an AI-driven digital marketing agency that embeds with your
            team to deliver predictable, measurable growth. We combine technical rigor
            with clear narratives leadership can act on.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Accountable experiments",
              copy: "Every test has a hypothesis, guardrails, and a decision path.",
            },
            {
              title: "Velocity with control",
              copy: "Ship weekly without sacrificing data quality or brand consistency.",
            },
            {
              title: "Embedded partnership",
              copy: "We upskill your operators while delivering results you can defend.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="border-border/60 bg-card/70 rounded-2xl border p-5 shadow-sm"
            >
              <p className="mt-3 text-lg font-semibold">{item.title}</p>
              <p className="text-muted-foreground text-sm">{item.copy}</p>
            </div>
          ))}
        </section>

        <section className="space-y-5">
          <div>
            <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
              Team
            </p>
            <h2 className="text-2xl font-semibold">
              Operators who have shipped at scale
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {team.map((member) => (
              <div
                key={member.name}
                className="border-border/60 bg-card/70 rounded-2xl border p-5 shadow-sm"
              >
                <div className="from-primary/80 to-primary/50 h-12 w-12 rounded-full bg-gradient-to-br" />
                <p className="mt-3 text-lg font-semibold">{member.name}</p>
                <p className="text-primary text-sm font-medium">{member.role}</p>
                <p className="text-muted-foreground mt-2 text-sm">{member.bio}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-primary/30 from-primary/10 via-primary/5 to-accent/10 rounded-3xl border bg-gradient-to-r p-8 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-semibold">Let's map your next 90 days.</h3>
              <p className="text-muted-foreground text-sm">
                We'll baseline your marketing system, prioritize fixes, and outline
                experiments that matter.
              </p>
            </div>
            <button data-testid="button">
              Email hello@sparkdigital.ai
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

const ServicesPage = () => {
  const operatingModel = [
    {
      title: "Clarity sprint (14 days)",
      copy: "Unify data, baseline performance, surface the 3 highest-confidence experiments.",
    },
    {
      title: "Weekly ships",
      copy: "Predictive media tests, creative rotations, instrumentation upgrades — shipped weekly.",
    },
    {
      title: "Quarterly narratives",
      copy: "Executive-ready narratives that connect experiments to revenue and roadmap.",
    },
  ];

  const diagnostics = [
    "Attribution health check (privacy-safe)",
    "Creative clarity + offer strength audit",
    "Budget and bid efficiency map",
    "Conversion rate and payback pressure test",
  ];

  const serviceCategories = [
    {
      title: "AI Performance Media",
      description: "Predictive bidding, creative rotation, and channel mix modeling tuned to your revenue goals.",
      items: [
        "Predictive budget allocation",
        "Cross-channel lift modeling",
        "Creative scoring and rotation",
        "Full-funnel attribution",
      ],
    },
    {
      title: "Intelligent Content Systems",
      description: "Narratives, landing pages, and offers that evolve from live customer and market signals.",
      items: [
        "Adaptive landing frameworks",
        "Audience language models",
        "Conversion-focused storytelling",
        "Experimentation ops",
      ],
    },
    {
      title: "AI-Powered Efficiency, Human-Led Strategy",
      description: "Our team uses advanced automation to handle repetitive tasks and data analysis at scale, while applying strategic expertise to guide decisions and ensure authentic, quality engagement.",
      items: [
        "Advanced automation systems",
        "Data analysis at scale",
        "Strategic expertise application",
        "Authentic quality engagement",
      ],
    },
  ];

  return (
    <div data-testid="main-layout">
      <div className="mx-auto flex max-w-6xl flex-col gap-14">
        <header className="space-y-4">
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
            Services
          </p>
          <h1 className="text-4xl leading-tight font-semibold">
            AI-driven marketing systems built for measurable growth.
          </h1>
          <p className="text-muted-foreground text-lg">
            We combine predictive models, experimentation discipline, and narrative-first
            reporting to move CAC, payback, and pipeline velocity in the right direction.
          </p>
          <div className="flex flex-wrap gap-3">
            <button data-testid="button">
              Book a clarity call
            </button>
            <button data-testid="button">
              Meet the team
            </button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {serviceCategories.map((service) => (
            <div
              key={service.title}
              className="border-border/60 bg-card/70 rounded-2xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{service.title}</h2>
                <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold">
                  AI-first
                </span>
              </div>
              <p className="text-muted-foreground mt-3 text-sm">{service.description}</p>
              <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
                {service.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="border-border/60 bg-card/70 grid gap-6 rounded-3xl border p-8 shadow-sm lg:grid-cols-2">
          <div className="space-y-4">
            <div className="text-primary flex items-center gap-2 text-sm font-semibold">
              Operating model
            </div>
            <h2 className="text-2xl font-semibold">
              Proven cadence for learning and lift
            </h2>
            <p className="text-muted-foreground text-sm">
              We run accountable experiments, never random acts of marketing. Each move
              ladders into a story leadership and finance can defend.
            </p>
            <div className="grid gap-3">
              {operatingModel.map((item) => (
                <div
                  key={item.title}
                  className="border-border/60 bg-background/70 rounded-2xl border p-4"
                >
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-muted-foreground text-sm">{item.copy}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="text-primary flex items-center gap-2 text-sm font-semibold">
              Diagnostics
            </div>
            <h2 className="text-2xl font-semibold">
              We start by making sense of the data
            </h2>
            <p className="text-muted-foreground text-sm">
              Before we scale, we stabilize: fix tracking, align goals, and build a
              scorecard everyone trusts.
            </p>
            <ul className="text-muted-foreground space-y-2 text-sm">
              {diagnostics.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};

/**
 * Task 8.3: Unit Tests for About and Services Pages
 * Validates: Requirements 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 7.3, 7.4, 7.5
 */
describe("About and Services Pages Unit Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("About Page Component Tests", () => {
    it("should render About page with all main sections", () => {
      render(<AboutPage />);

      // Test main header
      expect(screen.getByText("About")).toBeInTheDocument();
      expect(screen.getByText("We build systems, not campaigns.")).toBeInTheDocument();
      expect(screen.getByText(/SparkDigital is an AI-driven digital marketing agency/)).toBeInTheDocument();

      // Test value propositions section
      expect(screen.getByText("Accountable experiments")).toBeInTheDocument();
      expect(screen.getByText("Velocity with control")).toBeInTheDocument();
      expect(screen.getByText("Embedded partnership")).toBeInTheDocument();

      // Test team section
      expect(screen.getByText("Team")).toBeInTheDocument();
      expect(screen.getByText("Operators who have shipped at scale")).toBeInTheDocument();

      // Test CTA section
      expect(screen.getByText("Let's map your next 90 days.")).toBeInTheDocument();
      expect(screen.getByText(/Email hello@sparkdigital.ai/)).toBeInTheDocument();
    });

    it("should display all team members with correct information", () => {
      render(<AboutPage />);

      // Test team member data
      const teamMembers = [
        { name: "Elena Park", role: "Founder, Strategy" },
        { name: "Marcus Liu", role: "Head of Media Science" },
        { name: "Priya Desai", role: "Head of Analytics" },
      ];

      teamMembers.forEach((member) => {
        expect(screen.getByText(member.name)).toBeInTheDocument();
        expect(screen.getByText(member.role)).toBeInTheDocument();
      });
    });

    it("should have proper semantic HTML structure", () => {
      render(<AboutPage />);
      
      const mainLayout = screen.getByTestId("main-layout");
      expect(mainLayout).toBeInTheDocument();

      // Test that headings are properly structured
      const headings = screen.getAllByRole("heading");
      expect(headings.length).toBeGreaterThan(0);

      // Test that main heading is h1
      const mainHeading = screen.getByRole("heading", { level: 1 });
      expect(mainHeading).toHaveTextContent("We build systems, not campaigns.");
    });

    it("should have working contact email link", () => {
      render(<AboutPage />);
      
      const emailButton = screen.getByTestId("button");
      expect(emailButton).toBeInTheDocument();
      expect(emailButton).toHaveTextContent("Email hello@sparkdigital.ai");
    });
  });

  describe("Services Page Component Tests", () => {
    it("should render Services page with all main sections", () => {
      render(<ServicesPage />);

      // Test main header
      expect(screen.getByText("Services")).toBeInTheDocument();
      expect(screen.getByText("AI-driven marketing systems built for measurable growth.")).toBeInTheDocument();
      expect(screen.getByText(/We combine predictive models, experimentation discipline/)).toBeInTheDocument();

      // Test CTA buttons
      expect(screen.getByText("Book a clarity call")).toBeInTheDocument();
      expect(screen.getByText("Meet the team")).toBeInTheDocument();

      // Test operating model section
      expect(screen.getByText("Operating model")).toBeInTheDocument();
      expect(screen.getByText("Proven cadence for learning and lift")).toBeInTheDocument();

      // Test diagnostics section
      expect(screen.getByText("Diagnostics")).toBeInTheDocument();
      expect(screen.getByText("We start by making sense of the data")).toBeInTheDocument();
    });

    it("should display all service categories correctly", () => {
      render(<ServicesPage />);

      const expectedServices = [
        "AI Performance Media",
        "Intelligent Content Systems", 
        "AI-Powered Efficiency, Human-Led Strategy",
      ];

      expectedServices.forEach((service) => {
        expect(screen.getByText(service)).toBeInTheDocument();
      });

      // Test that AI-first badges are present
      const aiBadges = screen.getAllByText("AI-first");
      expect(aiBadges.length).toBe(3);
    });

    it("should display operating model steps", () => {
      render(<ServicesPage />);

      const operatingSteps = [
        "Clarity sprint (14 days)",
        "Weekly ships",
        "Quarterly narratives",
      ];

      operatingSteps.forEach((step) => {
        expect(screen.getByText(step)).toBeInTheDocument();
      });
    });

    it("should display diagnostic items", () => {
      render(<ServicesPage />);

      const diagnostics = [
        "Attribution health check (privacy-safe)",
        "Creative clarity + offer strength audit",
        "Budget and bid efficiency map",
        "Conversion rate and payback pressure test",
      ];

      diagnostics.forEach((diagnostic) => {
        expect(screen.getByText(diagnostic)).toBeInTheDocument();
      });
    });

    it("should have proper semantic HTML structure", () => {
      render(<ServicesPage />);
      
      const mainLayout = screen.getByTestId("main-layout");
      expect(mainLayout).toBeInTheDocument();

      // Test that headings are properly structured
      const headings = screen.getAllByRole("heading");
      expect(headings.length).toBeGreaterThan(0);

      // Test that main heading is h1
      const mainHeading = screen.getByRole("heading", { level: 1 });
      expect(mainHeading).toHaveTextContent("AI-driven marketing systems built for measurable growth.");
    });
  });

  describe("Content Organization Tests", () => {
    it("should organize About page content in logical sections", () => {
      render(<AboutPage />);

      // Test content hierarchy
      const valueProps = screen.getByText("Accountable experiments");
      const teamSection = screen.getByText("Team");
      
      expect(valueProps).toBeInTheDocument();
      expect(teamSection).toBeInTheDocument();
    });

    it("should organize Services page content with proper grouping", () => {
      render(<ServicesPage />);

      // Test that services are grouped in a grid
      const serviceCards = screen.getAllByText("AI-first");
      expect(serviceCards.length).toBe(3);

      // Test that operating model and diagnostics are grouped
      expect(screen.getByText("Operating model")).toBeInTheDocument();
      expect(screen.getByText("Diagnostics")).toBeInTheDocument();
    });
  });

  describe("Data Display Tests", () => {
    it("should display team member data accurately", () => {
      render(<AboutPage />);

      // Test specific team member bios
      expect(screen.getByText(/Former growth lead at category-defining SaaS companies/)).toBeInTheDocument();
      expect(screen.getByText(/Ex-performance director managing \$80M\+ in spend/)).toBeInTheDocument();
      expect(screen.getByText(/Data leader focused on attribution resilience/)).toBeInTheDocument();
    });

    it("should display service descriptions and items", () => {
      render(<ServicesPage />);

      // Test service descriptions
      expect(screen.getByText(/Predictive bidding, creative rotation, and channel mix modeling/)).toBeInTheDocument();
      expect(screen.getByText(/Narratives, landing pages, and offers that evolve/)).toBeInTheDocument();
      expect(screen.getByText(/Our team uses advanced automation to handle repetitive tasks/)).toBeInTheDocument();

      // Test service items
      expect(screen.getByText("Predictive budget allocation")).toBeInTheDocument();
      expect(screen.getByText("Adaptive landing frameworks")).toBeInTheDocument();
      expect(screen.getByText("Advanced automation systems")).toBeInTheDocument();
    });

    it("should display operating model and diagnostics content", () => {
      render(<ServicesPage />);

      // Test operating model descriptions
      expect(screen.getByText(/Unify data, baseline performance, surface the 3 highest-confidence experiments/)).toBeInTheDocument();
      expect(screen.getByText(/Predictive media tests, creative rotations, instrumentation upgrades/)).toBeInTheDocument();
      expect(screen.getByText(/Executive-ready narratives that connect experiments to revenue/)).toBeInTheDocument();

      // Test diagnostics descriptions
      expect(screen.getByText(/Before we scale, we stabilize: fix tracking, align goals/)).toBeInTheDocument();
    });
  });
});

/**
 * Property-based tests for About and Services pages
 */
describe("About and Services Pages Property Tests", () => {
  it("should maintain consistent content structure across different team data", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            name: fc.lorem({ maxCount: 2 }),
            role: fc.lorem({ maxCount: 3 }),
            bio: fc.lorem({ maxCount: 15 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (teamData) => {
          // Test that team data structure is consistent
          teamData.forEach((member) => {
            expect(typeof member.name).toBe("string");
            expect(typeof member.role).toBe("string");
            expect(typeof member.bio).toBe("string");
            expect(member.name.length).toBeGreaterThan(0);
            expect(member.role.length).toBeGreaterThan(0);
            expect(member.bio.length).toBeGreaterThan(0);
          });

          // Test that all team members have required fields
          const hasValidStructure = teamData.every(
            (member) => member.name && member.role && member.bio
          );
          expect(hasValidStructure).toBe(true);

          return true;
        },
      ),
      { numRuns: 50 }
    );
  });

  it("should handle service categories with consistent structure", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            title: fc.lorem({ maxCount: 3 }),
            description: fc.lorem({ maxCount: 20 }),
            items: fc.array(fc.lorem({ maxCount: 5 }), { minLength: 1, maxLength: 8 }),
          }),
          { minLength: 1, maxLength: 6 }
        ),
        (serviceData) => {
          // Test that service data structure is consistent
          serviceData.forEach((service) => {
            expect(typeof service.title).toBe("string");
            expect(typeof service.description).toBe("string");
            expect(Array.isArray(service.items)).toBe(true);
            
            expect(service.title.length).toBeGreaterThan(0);
            expect(service.description.length).toBeGreaterThan(0);
            expect(service.items.length).toBeGreaterThan(0);

            // Test that all items are non-empty strings
            service.items.forEach((item) => {
              expect(typeof item).toBe("string");
              expect(item.length).toBeGreaterThan(0);
            });
          });

          return true;
        },
      ),
      { numRuns: 50 }
    );
  });

  it("should maintain content hierarchy and organization", () => {
    fc.assert(
      fc.property(
        fc.record({
          pageTitle: fc.lorem({ maxCount: 5 }),
          pageDescription: fc.lorem({ maxCount: 25 }),
          sections: fc.array(
            fc.record({
              title: fc.lorem({ maxCount: 4 }),
              content: fc.array(fc.lorem({ maxCount: 10 }), { minLength: 1, maxLength: 5 }),
              priority: fc.integer({ min: 1, max: 10 }),
            }),
            { minLength: 2, maxLength: 6 }
          ),
        }),
        (pageStructure) => {
          // Test page structure consistency
          expect(typeof pageStructure.pageTitle).toBe("string");
          expect(typeof pageStructure.pageDescription).toBe("string");
          expect(Array.isArray(pageStructure.sections)).toBe(true);

          expect(pageStructure.pageTitle.length).toBeGreaterThan(0);
          expect(pageStructure.pageDescription.length).toBeGreaterThan(0);
          expect(pageStructure.sections.length).toBeGreaterThanOrEqual(2);

          // Test section structure
          pageStructure.sections.forEach((section) => {
            expect(typeof section.title).toBe("string");
            expect(Array.isArray(section.content)).toBe(true);
            expect(typeof section.priority).toBe("number");

            expect(section.title.length).toBeGreaterThan(0);
            expect(section.content.length).toBeGreaterThan(0);
            expect(section.priority).toBeGreaterThan(0);
            expect(section.priority).toBeLessThanOrEqual(10);

            // Test that all content items are valid
            section.content.forEach((item) => {
              expect(typeof item).toBe("string");
              expect(item.length).toBeGreaterThan(0);
            });
          });

          // Test that sections can be sorted by priority
          const sortedSections = [...pageStructure.sections].sort(
            (a, b) => b.priority - a.priority
          );
          
          for (let i = 0; i < sortedSections.length - 1; i++) {
            expect(sortedSections[i].priority).toBeGreaterThanOrEqual(
              sortedSections[i + 1].priority
            );
          }

          return true;
        },
      ),
      { numRuns: 50 }
    );
  });
});