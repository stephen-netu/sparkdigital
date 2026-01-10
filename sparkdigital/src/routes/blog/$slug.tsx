import { createFileRoute, notFound } from "@tanstack/react-router";
import DOMPurify from "isomorphic-dompurify";
import { MainLayout } from "~/components/layout/main-layout";
import { getPostBySlug } from "~/lib/content";
import { buildSeo } from "~/lib/seo";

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
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
            {post.category ?? "Insights"}
          </p>
          <h1 className="text-4xl leading-tight font-semibold">{post.title}</h1>
          <p className="text-muted-foreground text-sm">{post.description}</p>
          <div className="text-muted-foreground flex flex-wrap items-center gap-3 text-xs">
            <span>{new Date(post.date).toLocaleDateString()}</span>
            {post.readingTime && <span>{post.readingTime}</span>}
            {(post.tags ?? []).map((t: string) => (
              <span key={t} className="border-border/70 rounded-full border px-3 py-1">
                #{t}
              </span>
            ))}
          </div>
          {post.hero && (
            <img
              src={post.hero}
              alt={post.title}
              className="border-border/60 mt-2 h-auto w-full rounded-2xl border object-cover shadow-sm"
            />
          )}
        </header>

        <div
          className="prose prose-neutral dark:prose-invert prose-headings:tracking-tight prose-p:text-muted-foreground max-w-none"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.html) }}
        />
      </article>
    </MainLayout>
  );
}
