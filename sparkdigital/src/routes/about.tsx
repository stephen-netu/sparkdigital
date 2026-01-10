import { createFileRoute } from "@tanstack/react-router";
import { Users, Workflow, Zap } from "lucide-react";
import { MainLayout } from "~/components/layout/main-layout";
import { Button } from "~/components/ui/button";
import { siteConfig } from "~/config/site";
import { buildSeo } from "~/lib/seo";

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

export const Route = createFileRoute("/about")({
  head: () =>
    buildSeo({
      title: "About SparkDigital",
      description:
        "Meet the team building AI-driven marketing systems with accountable experimentation and revenue clarity.",
      path: "/about",
    }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <MainLayout>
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
              icon: Workflow,
              title: "Accountable experiments",
              copy: "Every test has a hypothesis, guardrails, and a decision path.",
            },
            {
              icon: Zap,
              title: "Velocity with control",
              copy: "Ship weekly without sacrificing data quality or brand consistency.",
            },
            {
              icon: Users,
              title: "Embedded partnership",
              copy: "We upskill your operators while delivering results you can defend.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="border-border/60 bg-card/70 rounded-2xl border p-5 shadow-sm"
            >
              <item.icon className="text-primary h-5 w-5" />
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
              <h3 className="text-xl font-semibold">Let’s map your next 90 days.</h3>
              <p className="text-muted-foreground text-sm">
                We’ll baseline your marketing system, prioritize fixes, and outline
                experiments that matter.
              </p>
            </div>
            <Button asChild>
              <a href={`mailto:${siteConfig.contactEmail}`}>
                Email {siteConfig.contactEmail}
              </a>
            </Button>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
