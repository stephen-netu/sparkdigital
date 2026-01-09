import { type Post, type PostMeta } from "~/lib/content";
import { getContentStyleClasses, getContentTypeFromMeta, extractHeadings, generateTableOfContents } from "~/lib/content-styles";
import { ContentRenderer } from "./content-renderer";
import { ContentLayout, ContentSection } from "./content-layout";
import { TypographyH1, TypographyLead, TypographyMuted } from "./typography";
import { MediaRenderer, type MediaItem } from "./media-renderer";
import { cn } from "~/lib/utils";

export interface ContentTemplateProps {
  post: Post;
  className?: string;
  showTableOfContents?: boolean;
  showAuthor?: boolean;
  showMeta?: boolean;
  relatedPosts?: PostMeta[];
}

export function ContentTemplate({
  post,
  className,
  showTableOfContents = true,
  showAuthor = true,
  showMeta = true,
  relatedPosts = []
}: ContentTemplateProps) {
  const contentType = getContentTypeFromMeta(post);
  const headings = extractHeadings(post.html);
  const tableOfContents = showTableOfContents && headings.length > 2 
    ? generateTableOfContents(headings) 
    : '';

  const heroMedia: MediaItem | undefined = post.hero ? {
    type: 'image',
    src: post.hero,
    alt: post.title,
    aspectRatio: '16/9'
  } : undefined;

  return (
    <article className={cn("content-template", className)}>
      {/* Hero Section */}
      {heroMedia && (
        <ContentSection padding="none" className="mb-8">
          <MediaRenderer media={heroMedia} className="w-full max-w-4xl mx-auto" />
        </ContentSection>
      )}

      {/* Header */}
      <ContentSection padding="sm">
        <div className="text-center max-w-3xl mx-auto">
          <TypographyH1 className="mb-4">
            {post.title}
          </TypographyH1>
          
          {post.description && (
            <TypographyLead className="mb-6">
              {post.description}
            </TypographyLead>
          )}

          {showMeta && (
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground mb-8">
              {post.date && (
                <time dateTime={post.date}>
                  {new Date(post.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </time>
              )}
              
              {post.readingTime && (
                <span>• {post.readingTime}</span>
              )}
              
              {post.category && (
                <span>• {post.category}</span>
              )}
              
              {post.wordCount && (
                <span>• {post.wordCount} words</span>
              )}
            </div>
          )}

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </ContentSection>

      {/* Main Content */}
      <ContentLayout maxWidth="lg" className="grid gap-8 lg:grid-cols-4">
        {/* Table of Contents */}
        {tableOfContents && (
          <aside className="lg:col-span-1 order-2 lg:order-1">
            <div className="sticky top-8">
              <h3 className="text-sm font-semibold text-foreground mb-4">
                Table of Contents
              </h3>
              <div 
                className="text-sm prose prose-sm max-w-none [&_ol]:list-decimal [&_ol]:ml-4 [&_li]:mb-1 [&_a]:text-muted-foreground [&_a:hover]:text-foreground [&_a]:no-underline"
                dangerouslySetInnerHTML={{ __html: tableOfContents }}
              />
            </div>
          </aside>
        )}

        {/* Content */}
        <div className={cn(
          "order-1 lg:order-2",
          tableOfContents ? "lg:col-span-3" : "lg:col-span-4"
        )}>
          <ContentRenderer
            html={post.html}
            contentType={contentType}
            className="mb-8"
          />

          {/* Author Section */}
          {showAuthor && post.author && (
            <div className="border-t border-border pt-8 mt-8">
              <div className="flex items-start gap-4">
                {post.author.avatar && (
                  <img
                    src={post.author.avatar}
                    alt={post.author.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                )}
                <div>
                  <h4 className="font-semibold text-foreground mb-1">
                    {post.author.name}
                  </h4>
                  {post.author.bio && (
                    <TypographyMuted className="mb-0">
                      {post.author.bio}
                    </TypographyMuted>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </ContentLayout>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <ContentSection 
          title="Related Posts" 
          background="muted" 
          padding="lg"
          className="mt-16"
        >
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.slice(0, 3).map((relatedPost) => (
              <RelatedPostCard key={relatedPost.slug} post={relatedPost} />
            ))}
          </div>
        </ContentSection>
      )}
    </article>
  );
}

interface RelatedPostCardProps {
  post: PostMeta;
}

function RelatedPostCard({ post }: RelatedPostCardProps) {
  return (
    <a
      href={`/blog/${post.slug}`}
      className="group block bg-card border border-border rounded-lg overflow-hidden hover:shadow-md transition-all duration-200"
    >
      {post.hero && (
        <div className="aspect-video overflow-hidden">
          <img
            src={post.hero}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        </div>
      )}
      <div className="p-6">
        <h3 className="font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          {post.title}
        </h3>
        {post.description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
            {post.description}
          </p>
        )}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {post.date && (
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString()}
            </time>
          )}
          {post.readingTime && (
            <>
              <span>•</span>
              <span>{post.readingTime}</span>
            </>
          )}
        </div>
      </div>
    </a>
  );
}