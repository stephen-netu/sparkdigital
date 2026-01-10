import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Wand2 } from "lucide-react";
import { MainLayout } from "~/components/layout/main-layout";
import { Button } from "~/components/ui/button";
import {
  differentiators,
  metrics,
  sampleMetrics,
  serviceCategories,
} from "~/config/site";
import { buildSeo } from "~/lib/seo";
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
        <Process />
        <MetricDashboard />
        <CaseSignals />
        <CTA />
      </div>
    </MainLayout>
  );
}

function Hero() {
  return (
    <section className="border-border/60 from-background via-background/50 to-accent/10 grid gap-10 rounded-3xl border bg-gradient-to-br p-8 shadow-sm lg:grid-cols-[1.4fr_1fr] lg:p-12">
      <div className="space-y-6">
        <div className="border-border/70 bg-card text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
          <Sparkles className="text-primary h-4 w-4" />
          AI-driven marketing systems
        </div>
        <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">
          Digital Marketing That Works: Get More Leads, Close More Sales. Guaranteed.
        </h1>
        <p className="text-muted-foreground text-lg sm:max-w-2xl">
          Our Average Client Adds $237,500/Month in Sales. We build tailored strategies
          that convert clicks into customers and ads into revenue.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button render={<Link to="/contact" />} nativeButton={false} size="lg">
            Book Your Free Strategy Session →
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
        <p className="text-muted-foreground text-sm">
          Real Results From Real Clients: Everything we do is designed to get you one
          thing: leads, sales, and revenue.
        </p>
      </div>
      <div className="relative">
        <div className="bg-primary/10 absolute -top-10 -left-10 h-24 w-24 rounded-full blur-3xl" />
        <div className="bg-accent/20 absolute -right-6 bottom-6 h-20 w-20 rounded-full blur-3xl" />
        <div className="border-border/60 bg-card/80 relative overflow-hidden rounded-2xl border p-6 shadow-lg">
          <div className="text-muted-foreground flex items-center justify-between text-sm">
            <span>Experiment control</span>
            <span>Live</span>
          </div>
          <div className="mt-4 space-y-3">
            {["Creative clarity", "Predictive spend", "Attribution health"].map(
              (label, idx) => (
                <motion.div
                  key={label}
                  className="border-border/80 bg-background/80 flex items-center justify-between rounded-lg border px-4 py-3"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * idx }}
                >
                  <div className="flex items-center gap-3">
                    <div className="from-primary/80 to-primary/50 text-background flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br">
                      <Wand2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{label}</p>
                      <p className="text-muted-foreground text-xs">
                        Weekly insights, daily signals.
                      </p>
                    </div>
                  </div>
                  <span className="text-primary text-sm font-semibold">
                    +{12 + idx * 6}%
                  </span>
                </motion.div>
              ),
            )}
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
    <section className="border-border/60 bg-card/70 rounded-3xl border p-8 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
            Live performance snapshot
          </p>
          <h2 className="text-2xl font-semibold">Targets vs. current performance</h2>
        </div>
        <span className="text-muted-foreground text-xs">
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
              <div className="bg-border/80 h-3 rounded-full">
                <div
                  className="from-primary to-primary/60 h-3 rounded-full bg-gradient-to-r transition-all"
                  style={{ width: `${pct}%` }}
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={m.label}
                />
              </div>
              <div className="text-muted-foreground text-xs">{directionPositive}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Process() {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
            Our Process
          </p>
          <h2 className="text-2xl font-semibold">Analyse, Execute, Scale</h2>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="border-border/60 bg-card/70 rounded-2xl border p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Analyse</h3>
            <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold">
              1
            </span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm">
            We dive deep into your data, audience, and competitive landscape to identify
            untapped opportunities and performance gaps.
          </p>
          <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
              <span>Audience behavior analysis</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
              <span>Competitive intelligence</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
              <span>Performance baseline audit</span>
            </li>
          </ul>
        </div>
        <div className="border-border/60 bg-card/70 rounded-2xl border p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Execute</h3>
            <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold">
              2
            </span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm">
            AI-powered efficiency meets human-led strategy. We implement targeted
            campaigns with advanced automation while applying strategic expertise.
          </p>
          <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
              <span>Campaign deployment</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
              <span>Real-time optimization</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
              <span>Conversion rate optimization</span>
            </li>
          </ul>
        </div>
        <div className="border-border/60 bg-card/70 rounded-2xl border p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Scale</h3>
            <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold">
              3
            </span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm">
            We scale what works, eliminate what doesn't, and continuously optimize to
            dominate search and social platforms.
          </p>
          <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
              <span>Budget scaling strategies</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
              <span>Channel expansion</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-primary mt-1 h-1.5 w-1.5 rounded-full" />
              <span>Performance reporting</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function MetricGrid() {
  return (
    <section className="border-border/60 bg-card/60 rounded-3xl border p-8 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
            Measurable outcomes
          </p>
          <h2 className="text-2xl font-semibold">Signals from recent engagements</h2>
        </div>
        <Link to="/services" className="text-primary text-sm hover:underline">
          How we achieve this →
        </Link>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="group border-border/60 bg-background/70 hover:border-primary/60 rounded-2xl border p-4 transition hover:shadow-sm"
          >
            <p className="text-primary text-3xl font-semibold tracking-tight">
              {metric.value}
            </p>
            <p className="mt-1 text-sm font-semibold">{metric.label}</p>
            <p className="text-muted-foreground text-sm">{metric.detail}</p>
            <div className="bg-primary/15 group-hover:bg-primary/30 mt-3 h-1 rounded-full transition" />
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
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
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
            className="border-border/60 bg-card/70 rounded-2xl border p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{service.title}</h3>
              <span className="text-primary text-xs font-semibold">AI-first</span>
            </div>
            <p className="text-muted-foreground mt-2 text-sm">{service.description}</p>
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
      </div>
    </section>
  );
}

function CaseSignals() {
  return (
    <section className="border-border/60 bg-card/70 grid gap-6 rounded-3xl border p-8 shadow-sm lg:grid-cols-[1.1fr_1fr]">
      <div>
        <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
          How we operate
        </p>
        <h2 className="mt-2 text-2xl font-semibold">
          Weekly ships, monthly step-changes, quarterly narratives you can defend.
        </h2>
        <p className="text-muted-foreground mt-3 text-sm">
          We translate data into decisions with crisp documentation, experiment
          guardrails, and instrumentation that survives privacy changes.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {[
            "Clarity sprints",
            "Predictive testing",
            "Narrative reviews",
            "Revenue-aligned",
          ].map((tag) => (
            <span
              key={tag}
              className="border-border/70 bg-background/70 rounded-full border px-3 py-1 text-xs font-semibold"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="grid gap-3">
        {differentiators.map((item, idx) => (
          <div
            key={item.title}
            className={cn(
              "border-border/60 bg-background/70 rounded-2xl border p-5 transition",
              idx === 0 ? "shadow-sm" : "",
            )}
          >
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="text-muted-foreground mt-2 text-sm">{item.copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="border-primary/40 from-primary/10 via-primary/5 to-accent/10 rounded-3xl border bg-gradient-to-r p-8 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-semibold">
            Ready to get more leads and close more sales?
          </h3>
          <p className="text-muted-foreground text-sm">
            Book Your Free Strategy Session and discover how our AI-driven strategies can
            transform your marketing results.
          </p>
        </div>
        <div className="flex gap-3">
          <Button render={<Link to="/contact" />} nativeButton={false}>
            Book Your Free Strategy Session →
          </Button>
          <Button variant="outline" render={<Link to="/blog" />} nativeButton={false}>
            View insights
          </Button>
        </div>
      </div>
    </section>
  );
}
