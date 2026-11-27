import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BlogPostFooter,
  BlogPostHeroKicker,
} from "@/components/blog/BlogPostChrome";
import BlogPostBody from "@/components/blog/BlogPostBody";
import HeroBanner from "@/components/HeroBanner";
import ContentSection from "@/components/layout/ContentSection";
import { getSiteConfig } from "@/lib/content";
import { newsDateTimeAttr } from "@/lib/content/date";
import { listBlogPostSlugs, loadBlogPost } from "@/lib/content/load-blog";
import { getRelatedPaperForBlog } from "@/lib/content/load-publications";
import { parsePublicationVenue } from "@/lib/publications-utils";
import { fetchGitHubStarsMap } from "@/lib/github-stars";
import { getSiteUrl } from "@/lib/site/site-url";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return listBlogPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = loadBlogPost(slug);
  if (!post) {
    return {};
  }

  const site = getSiteConfig();
  const canonical = `/blog/${post.id}`;
  const authorNames = post.authors.map((author) => author.name);

  return {
    title: post.title,
    description: post.desc,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title: `${post.title} | ${site.name}`,
      description: post.desc,
      url: canonical,
      ...(authorNames.length > 0 ? { authors: authorNames } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.title} | ${site.name}`,
      description: post.desc,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = loadBlogPost(slug);
  if (!post) {
    notFound();
  }

  const site = getSiteConfig();
  const githubStars = await fetchGitHubStarsMap(post.links.map((link) => link.href));
  const relatedPaper = getRelatedPaperForBlog(slug);
  const relatedPaperVenue = relatedPaper
    ? parsePublicationVenue(relatedPaper.venue)
    : null;
  const heroKicker = (
    <BlogPostHeroKicker
      date={post.date}
      authorLabel={post.author}
      authors={post.authors}
    />
  );

  const siteUrl = getSiteUrl();
  const postUrl = `${siteUrl}/blog/${post.id}`;
  const publishedIso = newsDateTimeAttr(post.date);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.desc,
    url: postUrl,
    ...(publishedIso ? { datePublished: publishedIso } : {}),
    ...(post.cover ? { image: `${siteUrl}${post.cover}` } : {}),
    author:
      post.authors.length > 0
        ? post.authors.map((a) => ({
            "@type": "Person",
            name: a.name,
            ...(a.profileHref ? { url: `${siteUrl}${a.profileHref}` } : {}),
          }))
        : post.author
          ? { "@type": "Person", name: post.author }
          : { "@type": "Organization", name: site.name },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: siteUrl,
    },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroBanner
        title={post.title}
        kicker={heroKicker || site.name}
        tags={post.tags}
        compact
      />

      <ContentSection className="section-page-body section-page-body--blog">
        <article className="blog-post-page">
          <BlogPostBody content={post.body} links={post.links} githubStars={githubStars} />

          <BlogPostFooter
            relatedPaper={
              relatedPaper
                ? {
                    title: relatedPaper.title,
                    href: relatedPaper.href,
                    conference: relatedPaperVenue?.conference,
                    year: relatedPaperVenue?.year,
                  }
                : null
            }
          />
        </article>
      </ContentSection>
    </main>
  );
}
