import { siteConfig } from "~/config/site";

type SEOInput = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
};

export function buildSeo({
  title,
  description,
  path = "",
  image = `${siteConfig.url}/og-default.svg`,
  type = "website",
}: SEOInput) {
  const url = `${siteConfig.url}${siteConfig.basePath}${path}`;
  return {
    meta: [
      { title: `${title} | ${siteConfig.name}` },
      { name: "description", content: description },
      { name: "og:title", content: title },
      { name: "og:description", content: description },
      { name: "og:type", content: type },
      { name: "og:url", content: url },
      { name: "og:site_name", content: siteConfig.name },
      { name: "og:image", content: image },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": type === "article" ? "Article" : "Organization",
          name: siteConfig.name,
          url,
          description,
          sameAs: Object.values(siteConfig.social),
        }),
      },
    ],
  };
}
