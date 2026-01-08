import { createFileRoute, notFound } from "@tanstack/react-router";
import DOMPurify from "isomorphic-dompurify";
import { MainLayout } from "~/components/layout/main-layout";
import { buildSeo } from "~/lib/seo";
import { getPostBySlug } from "~/lib/content";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPostBySlug(params.slug);
    if (!post) {
      throw notFound();
    }
    return { post };
  },
  head: ({ loaderData }) =>
    buildSeo({
      title: loaderData?.post.title ?? "Insight",
      description: loaderData?.post.description ?? "",
      path: `/blog/${loaderData?.post.slug}`,
      image: loaderData?.post.hero,
      type: "article",
    }),
  component: PostPage,
});

function PostPage() {
  const { post } = Route.useLoaderData();

  return (
    <MainLayout>
      <article className="mx-auto flex max-w-4xl flex-col gap-6">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
            {post.category ?? "Insights"}
          </p>
          <h1 className="text-4xl font-semibold leading-tight">{post.title}</h1>
          <p className="text-muted-foreground text-sm">{post.description}</p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>{new Date(post.date).toLocaleDateString()}</span>
            {post.readingTime && <span>{post.readingTime}</span>}
            {(post.tags ?? []).map((t: string) => (
              <span key={t} className="rounded-full border border-border/70 px-3 py-1">
                #{t}
              </span>
            ))}
          </div>
          {post.hero && (
            <img
              src={post.hero}
              alt={post.title}
              className="mt-2 h-auto w-full rounded-2xl border border-border/60 object-cover shadow-sm"
            />
          )}
        </header>

        <div
          className="prose prose-neutral max-w-none dark:prose-invert prose-headings:tracking-tight prose-p:text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.html) }}
        />
      </article>
    </MainLayout>
  );
}
