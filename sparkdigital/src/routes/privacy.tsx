import { createFileRoute } from "@tanstack/react-router";
import { MainLayout } from "~/components/layout/main-layout";
import { siteConfig } from "~/config/site";
import { buildSeo } from "~/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    buildSeo({
      title: "Privacy policy",
      description:
        "How SparkDigital handles data, measurement, and consent for marketing systems.",
      path: "/privacy",
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <MainLayout>
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <header className="space-y-2">
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
            Privacy
          </p>
          <h1 className="text-4xl leading-tight font-semibold">
            Privacy & data handling
          </h1>
          <p className="text-muted-foreground text-sm">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </header>

        <section className="text-muted-foreground space-y-3 text-sm leading-relaxed">
          <p>
            SparkDigital is committed to responsible data use. We collect only what is
            necessary to deliver agreed services, and we minimize retention. We do not
            sell or rent client or visitor data.
          </p>
          <div className="space-y-2">
            <h2 className="text-foreground text-lg font-semibold">What we collect</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>Contact details you submit via forms.</li>
              <li>Analytics signals for site performance and security.</li>
              <li>Engagement data for experiments, where consented.</li>
            </ul>
          </div>
          <div className="space-y-2">
            <h2 className="text-foreground text-lg font-semibold">How we use data</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>To respond to inquiries and provide services.</li>
              <li>To measure and improve marketing performance.</li>
              <li>To maintain security and prevent abuse.</li>
            </ul>
          </div>
          <div className="space-y-2">
            <h2 className="text-foreground text-lg font-semibold">Your choices</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Request, update, or delete your data by emailing {siteConfig.contactEmail}
                .
              </li>
              <li>Opt out of non-essential analytics via browser controls.</li>
              <li>Control marketing communications via unsubscribe links.</li>
            </ul>
          </div>
          <p>
            For questions, contact{" "}
            <a
              className="text-primary underline"
              href={`mailto:${siteConfig.contactEmail}`}
            >
              {siteConfig.contactEmail}
            </a>
            .
          </p>
        </section>
      </div>
    </MainLayout>
  );
}
