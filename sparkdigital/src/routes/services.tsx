import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Brain, Compass } from "lucide-react";
import { MainLayout } from "~/components/layout/main-layout";
import { Button } from "~/components/ui/button";
import { serviceCategories } from "~/config/site";
import { buildSeo } from "~/lib/seo";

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

export const Route = createFileRoute("/services")({
  head: () =>
    buildSeo({
      title: "Services",
      description:
        "SparkDigital offers AI-native media, creative, and analytics systems with accountable experimentation.",
      path: "/services",
    }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <MainLayout>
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
            <Button render={<Link to="/contact" />} nativeButton={false} size="lg">
              Book a clarity call
            </Button>
            <Button
              variant="outline"
              render={<Link to="/about" />}
              nativeButton={false}
              size="lg"
            >
              Meet the team
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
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
              <Compass className="h-4 w-4" />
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
              <BarChart3 className="h-4 w-4" />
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
                  <Brain className="text-primary h-4 w-4" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
