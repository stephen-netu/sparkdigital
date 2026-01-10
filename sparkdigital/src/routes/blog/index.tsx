import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { z } from "zod";
import { MainLayout } from "~/components/layout/main-layout";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  getAllCategories,
  getAllTags,
  paginatePosts,
  searchPosts,
  type PostMeta,
} from "~/lib/content";
import { buildSeo } from "~/lib/seo";

export const Route = createFileRoute("/blog/")({
  validateSearch: z.object({
    q: z.string().optional(),
    tag: z.string().optional(),
    category: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
  }),
  head: () =>
    buildSeo({
      title: "Insights & blog",
      description: "Strategy narratives and practical playbooks from SparkDigital.",
      path: "/blog",
    }),
  component: BlogPage,
});

function BlogPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const allTags = useMemo<string[]>(() => getAllTags(), []);
  const allCategories = useMemo<string[]>(() => getAllCategories(), []);
  const filtered = useMemo(
    () =>
      searchPosts({
        q: search.q,
        tag: search.tag,
        category: search.category,
      }),
    [search.category, search.q, search.tag],
  );
  const paginated = useMemo(
    () => paginatePosts(filtered, search.page, 6),
    [filtered, search.page],
  );
  const pages = paginated.pages;
  const { q, tag, category } = search;

  return (
    <MainLayout>
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <header className="space-y-3">
          <p className="text-primary text-xs font-semibold tracking-[0.1em] uppercase">
            Blog
          </p>
          <h1 className="text-4xl leading-tight font-semibold">
            Insight capsules, not fluff.
          </h1>
          <p className="text-muted-foreground text-lg">
            Field notes on AI-driven marketing systems, creative rotation, attribution
            resilience, and revenue storytelling.
          </p>
        </header>

        <SearchControls
          tags={allTags}
          categories={allCategories}
          q={q}
          tag={tag}
          category={category}
          search={search}
          navigate={navigate}
        />

        <div className="grid gap-4 md:grid-cols-2">
          {paginated.items.map((post: PostMeta) => (
            <article
              key={post.slug}
              className="border-border/60 bg-card/70 rounded-2xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="text-muted-foreground flex items-center justify-between text-xs">
                <span>{post.category ?? "Insights"}</span>
                <span>{new Date(post.date).toLocaleDateString()}</span>
              </div>
              <Link to="/blog/$slug" params={{ slug: post.slug }}>
                <h2 className="hover:text-primary mt-3 text-xl font-semibold">
                  {post.title}
                </h2>
              </Link>
              <p className="text-muted-foreground mt-2 text-sm">{post.description}</p>
              <div className="text-muted-foreground mt-3 flex flex-wrap gap-2 text-xs">
                {(post.tags ?? []).map((t) => (
                  <Link key={t} to="/blog" search={{ ...search, tag: t, page: 1 }}>
                    <span className="border-border/70 bg-background/70 hover:border-primary/60 hover:text-primary rounded-full border px-3 py-1">
                      #{t}
                    </span>
                  </Link>
                ))}
              </div>
              <div className="mt-4">
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="text-primary text-sm font-semibold hover:underline"
                >
                  Read insight →
                </Link>
              </div>
            </article>
          ))}
        </div>

        {pages > 1 && (
          <div className="border-border/60 bg-card/70 flex items-center justify-between rounded-xl border p-4 text-sm">
            <span>
              Page {paginated.page} of {pages}
            </span>
            <div className="flex gap-2">
              <PaginationButton
                disabled={paginated.page <= 1}
                page={paginated.page - 1}
                navigate={navigate}
              >
                Previous
              </PaginationButton>
              <PaginationButton
                disabled={paginated.page >= pages}
                page={paginated.page + 1}
                navigate={navigate}
              >
                Next
              </PaginationButton>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

function SearchControls({
  tags,
  categories,
  q,
  tag,
  category,
  navigate,
  search,
}: {
  readonly tags: string[];
  readonly categories: string[];
  readonly q?: string;
  readonly tag?: string;
  readonly category?: string;
  readonly navigate: ReturnType<typeof Route.useNavigate>;
  readonly search: ReturnType<typeof Route.useSearch>;
}) {
  return (
    <div className="border-border/60 bg-card/70 rounded-2xl border p-5 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          placeholder="Search insights"
          defaultValue={q ?? ""}
          onBlur={(e) =>
            navigate({
              search: {
                ...search,
                q: e.target.value || undefined,
                page: 1,
              },
            })
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              navigate({
                search: {
                  ...search,
                  q: e.currentTarget.value || undefined,
                  page: 1,
                },
              });
            }
          }}
        />
        <div className="flex gap-2">
          <select
            defaultValue={category ?? ""}
            className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
            onChange={(e) =>
              navigate({
                search: {
                  ...search,
                  category: e.target.value || undefined,
                  page: 1,
                },
              })
            }
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            defaultValue={tag ?? ""}
            className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
            onChange={(e) =>
              navigate({
                search: {
                  ...search,
                  tag: e.target.value || undefined,
                  page: 1,
                },
              })
            }
          >
            <option value="">All tags</option>
            {tags.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
      {(tag || category || q) && (
        <div className="text-muted-foreground mt-3 flex items-center justify-between text-sm">
          <span>Filtered results</span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate({ search: {} })}
            className="text-primary"
          >
            Clear
          </Button>
        </div>
      )}
    </div>
  );
}

function PaginationButton({
  children,
  disabled,
  page,
  navigate,
}: {
  readonly children: React.ReactNode;
  readonly disabled: boolean;
  readonly page: number;
  readonly navigate: ReturnType<typeof Route.useNavigate>;
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={disabled}
      onClick={() =>
        navigate({
          search: {
            ...Route.useSearch(),
            page,
          },
        })
      }
    >
      {children}
    </Button>
  );
}
