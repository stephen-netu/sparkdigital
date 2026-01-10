import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MainLayout } from "~/components/layout/main-layout";
import { NewsletterForm } from "~/components/newsletter-form";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { generateId, getFormAriaAttributes, useAnnouncer } from "~/lib/accessibility";
import { ContentSkeleton, createLazyComponent } from "~/lib/lazy-loading";
import { getResponsiveContainer, useResponsive } from "~/lib/responsive";
import { buildSeo } from "~/lib/seo";

// Lazy load the AI Insight Demo component
const LazyAIInsightDemo = createLazyComponent(
  () =>
    import("~/components/ai-insight-demo").then((m) => ({ default: m.AIInsightDemo })),
  () => (
    <div className="border-border/60 bg-card/70 rounded-2xl border p-6 shadow-sm">
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="bg-muted h-6 w-64 animate-pulse rounded" />
          <div className="bg-muted h-4 w-96 animate-pulse rounded" />
        </div>
        <ContentSkeleton lines={4} />
      </div>
    </div>
  ),
);

type ContactForm = {
  name: string;
  email: string;
  company: string;
  message: string;
  newsletter: boolean;
};

export const Route = createFileRoute("/contact")({
  head: () =>
    buildSeo({
      title: "Contact SparkDigital",
      description:
        "Book a clarity call or reach out about AI-driven marketing. Expect a response within one business day.",
      path: "/contact",
    }),
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState<ContactForm>({
    name: "",
    email: "",
    company: "",
    message: "",
    newsletter: true,
  });

  const { announce, AnnouncerComponent } = useAnnouncer();
  const { isMobile } = useResponsive();

  const { mutateAsync, isPending, isSuccess, error } = useMutation({
    mutationFn: async (payload: ContactForm) => {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? "Something went wrong");
      }
      return res.json();
    },
    onSuccess: () => {
      announce(
        "Message sent successfully. We'll reply within one business day.",
        "polite",
      );
    },
    onError: (error) => {
      announce(`Error sending message: ${error.message}`, "assertive");
    },
  });

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await mutateAsync(form);
  };

  return (
    <MainLayout>
      <AnnouncerComponent />
      <div className={cn(getResponsiveContainer("lg"), "flex flex-col gap-8 sm:gap-10")}>
        <header className="space-y-3">
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
            Contact
          </p>
          <h1 className="text-4xl leading-tight font-semibold">
            Let’s map your next 90 days.
          </h1>
          <p className="text-muted-foreground text-lg">
            We respond within one business day with a proposed clarity sprint and the
            first three experiments we’d run.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <form
            onSubmit={submit}
            className="border-border/60 bg-card/70 space-y-4 rounded-2xl border p-6 shadow-sm"
            noValidate
            aria-label="Contact form"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Name"
                id="name"
                value={form.name}
                onChange={(v) => setForm((s) => ({ ...s, name: v }))}
                required
                disabled={isPending}
                error={error && !form.name ? "Name is required" : undefined}
              />
              <Field
                label="Work email"
                id="email"
                type="email"
                value={form.email}
                onChange={(v) => setForm((s) => ({ ...s, email: v }))}
                required
                disabled={isPending}
                error={error && !form.email ? "Email is required" : undefined}
              />
            </div>
            <Field
              label="Company"
              id="company"
              value={form.company}
              onChange={(v) => setForm((s) => ({ ...s, company: v }))}
              disabled={isPending}
            />
            <div className="grid gap-2">
              <Label htmlFor="message">What should we know?</Label>
              <textarea
                id="message"
                required
                minLength={20}
                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-primary min-h-[140px] rounded-md border px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={form.message}
                onChange={(e) => setForm((s) => ({ ...s, message: e.target.value }))}
                disabled={isPending}
                placeholder="Timeline, goals, current challenges…"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.newsletter}
                onChange={(e) => setForm((s) => ({ ...s, newsletter: e.target.checked }))}
                disabled={isPending}
              />
              Keep me updated with SparkDigital insights.
            </label>
            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="w-full sm:w-auto"
            >
              {isPending ? "Sending..." : "Send message"}
            </Button>
            {isSuccess && (
              <p className="text-sm text-green-600">
                Thanks — we’ll reply within one business day.
              </p>
            )}
            {error && <p className="text-sm text-red-600">{error.message}</p>}
          </form>

          <aside className="border-border/60 bg-card/70 text-muted-foreground space-y-4 rounded-2xl border p-6 text-sm shadow-sm">
            <p className="text-foreground text-lg font-semibold">What to expect</p>
            <ul className="space-y-2">
              <li>Response within one business day.</li>
              <li>Lightweight data request to baseline performance.</li>
              <li>Three recommended experiments with projected impact.</li>
            </ul>
            <div className="border-border/60 bg-background/80 rounded-xl border p-4">
              <p className="text-foreground font-semibold">Prefer email?</p>
              <a
                className="text-primary underline"
                href="mailto:hello@sparkdigital.ai?subject=Clarity%20sprint%20request"
              >
                hello@sparkdigital.ai
              </a>
            </div>

            <div className="space-y-2 pt-2">
              <p className="text-foreground font-semibold">Stay in the loop</p>
              <p className="text-muted-foreground text-xs">
                Monthly signals on creative rotation, attribution resilience, and growth
                experiments.
              </p>
              <NewsletterForm />
            </div>
          </aside>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold">See Your Potential Impact</h2>
            <p className="text-muted-foreground">
              Get a preview of how our AI-driven optimization could improve your marketing
              performance.
            </p>
          </div>
          <LazyAIInsightDemo />
        </div>
      </div>
    </MainLayout>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  required,
  disabled,
  type = "text",
  error,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly type?: string;
  readonly error?: string;
}) {
  const fieldId = generateId(id);
  const errorId = `${fieldId}-error`;
  const ariaAttributes = getFormAriaAttributes(fieldId, error);

  return (
    <div className="grid gap-2">
      <Label htmlFor={fieldId}>
        {label}
        {required && (
          <span className="ml-1 text-red-500" aria-label="required">
            *
          </span>
        )}
      </Label>
      <Input
        id={fieldId}
        name={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        {...ariaAttributes}
      />
      {error && (
        <p id={errorId} className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
