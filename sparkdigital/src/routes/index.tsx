import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Wand2 } from "lucide-react";
import { MainLayout } from "~/components/layout/main-layout";
import { Button } from "~/components/ui/button";
import { buildSeo } from "~/lib/seo";
import { LazyImage } from "~/lib/lazy-loading";
import {
  differentiators,
  metrics,
  sampleMetrics,
  serviceCategories,
  siteConfig,
} from "~/config/site";
import { cn } from "~/lib/utils";

export const Route = createFileRoute("/")({
  head: () =>
    buildSeo({
      title: "AI-driven digital marketing agency",
      description:
        "SparkDigital builds intelligent media, creative, and analytics systems that compound revenue with accountable experiments.",
      path: "/",
    }),
  component: HomePage,
});

function HomePage() {
  return (
    <MainLayout>
      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        <Hero />
        <MetricGrid />
        <Services />
        <MetricDashboard />
        <CaseSignals />
        <CTA />
      </div>
    </MainLayout>
  );
}

function Hero() {
  return (
    <section className="grid gap-10 rounded-3xl border border-border/60 bg-gradient-to-br from-background via-background/50 to-accent/10 p-8 shadow-sm lg:grid-cols-[1.4fr_1fr] lg:p-12">
      <div className="space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          AI-driven marketing systems
        </div>
        <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
          Make every marketing dollar compound with accountable experiments.
        </h1>
        <p className="text-lg text-muted-foreground sm:max-w-2xl">
          SparkDigital wires intelligence into media, creative, and analytics so
          your team ships weekly, learns daily, and scales confidently.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button render={<Link to="/contact" />} nativeButton={false} size="lg">
            Book a clarity call
          </Button>
          <Button
            variant="outline"
            render={<Link to="/services" />}
            nativeButton={false}
            size="lg"
          >
            See how we work
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Fastest results in 90 days: CAC down, creative win rates up, attribution clarity restored.
        </p>
      </div>
      <div className="relative">
        <div className="absolute -left-10 -top-10 h-24 w-24 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -right-6 bottom-6 h-20 w-20 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/80 p-6 shadow-lg">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Experiment control</span>
            <span>Live</span>
          </div>
          <div className="mt-4 space-y-3">
            {["Creative clarity", "Predictive spend", "Attribution health"].map((label, idx) => (
              <motion.div
                key={label}
                className="flex items-center justify-between rounded-lg border border-border/80 bg-background/80 px-4 py-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/80 to-primary/50 text-background flex items-center justify-center">
                    <Wand2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{label}</p>
                    <p className="text-xs text-muted-foreground">
                      Weekly insights, daily signals.
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-primary">
                  +{12 + idx * 6}%
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricDashboard() {
  const metricsQuery = useQuery({
    queryKey: ["metrics"],
    queryFn: async () => {
      const res = await fetch("/api/metrics");
      if (!res.ok) throw new Error("Failed to load metrics");
      return (await res.json()) as { items: typeof sampleMetrics };
    },
    staleTime: 60_000,
  });

  const items = metricsQuery.data?.items ?? sampleMetrics;

  return (
    <section className="rounded-3xl border border-border/60 bg-card/70 p-8 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
            Live performance snapshot
          </p>
          <h2 className="text-2xl font-semibold">Targets vs. current performance</h2>
        </div>
        <span className="text-xs text-muted-foreground">
          {metricsQuery.isLoading ? "Loading…" : "Synthetic demo data"}
        </span>
      </div>
      <div className="mt-6 space-y-4">
        {items.map((m) => {
          const pct = Math.min(100, Math.round((m.current / m.target) * 100));
          const directionPositive = m.current >= m.target ? "Improving" : "Behind";
          return (
            <div key={m.label} className="space-y-2">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>{m.label}</span>
                <span className="text-muted-foreground">
                  {m.current}
                  {m.unit ? ` ${m.unit}` : ""} target {m.target}
                </span>
              </div>
              <div className="h-3 rounded-full bg-border/80">
                <div
                  className="h-3 rounded-full bg-gradient-to-r from-primary to-primary/60 transition-all"
                  style={{ width: `${pct}%` }}
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={m.label}
                />
              </div>
              <div className="text-xs text-muted-foreground">{directionPositive}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function MetricGrid() {
  return (
    <section className="rounded-3xl border border-border/60 bg-card/60 p-8 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
            Measurable outcomes
          </p>
          <h2 className="text-2xl font-semibold">Signals from recent engagements</h2>
        </div>
        <Link to="/services" className="text-sm text-primary hover:underline">
          How we achieve this →
        </Link>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="group rounded-2xl border border-border/60 bg-background/70 p-4 transition hover:border-primary/60 hover:shadow-sm"
          >
            <p className="text-3xl font-semibold tracking-tight text-primary">
              {metric.value}
            </p>
            <p className="mt-1 text-sm font-semibold">{metric.label}</p>
            <p className="text-sm text-muted-foreground">{metric.detail}</p>
            <div className="mt-3 h-1 rounded-full bg-primary/15 transition group-hover:bg-primary/30" />
          </div>
        ))}
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
            Capabilities
          </p>
          <h2 className="text-2xl font-semibold">AI-native service lines</h2>
        </div>
        <Button variant="ghost" render={<Link to="/services" />} nativeButton={false}>
          View services <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {serviceCategories.map((service) => (
          <div
            key={service.title}
            className="rounded-2xl border border-border/60 bg-card/70 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{service.title}</h3>
              <span className="text-xs font-semibold text-primary">AI-first</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {service.items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function CaseSignals() {
  return (
    <section className="grid gap-6 rounded-3xl border border-border/60 bg-card/70 p-8 shadow-sm lg:grid-cols-[1.1fr_1fr]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
          How we operate
        </p>
        <h2 className="mt-2 text-2xl font-semibold">
          Weekly ships, monthly step-changes, quarterly narratives you can defend.
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          We translate data into decisions with crisp documentation, experiment guardrails,
          and instrumentation that survives privacy changes.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {["Clarity sprints", "Predictive testing", "Narrative reviews", "Revenue-aligned"].map(
            (tag) => (
              <span
                key={tag}
                className="rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-semibold"
              >
                {tag}
              </span>
            ),
          )}
        </div>
      </div>
      <div className="grid gap-3">
        {differentiators.map((item, idx) => (
          <div
            key={item.title}
            className={cn(
              "rounded-2xl border border-border/60 bg-background/70 p-5 transition",
              idx === 0 ? "shadow-sm" : "",
            )}
          >
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="mt-2 text-sm text-muted-foreground">{item.copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="rounded-3xl border border-primary/40 bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 p-8 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-semibold">Ready for a clarity sprint?</h3>
          <p className="text-sm text-muted-foreground">
            14 days to baseline your performance, surface quick wins, and plan accountable experiments.
          </p>
        </div>
        <div className="flex gap-3">
          <Button render={<Link to="/contact" />} nativeButton={false}>
            Schedule time
          </Button>
          <Button variant="outline" render={<Link to="/blog" />} nativeButton={false}>
            View insights
          </Button>
        </div>
      </div>
    </section>
  );
}
