"use client";

import Link from "next/link";
import BlogAuthorMeta from "@/components/blog/BlogAuthorMeta";
import { formatDisplayDate } from "@/lib/content/date";
import { pick, useLang } from "@/lib/i18n/language-context";
import type { BlogAuthorRef } from "@/types/lab";

type BlogPostHeroKickerProps = {
  date: string;
  authorLabel?: string;
  authors: BlogAuthorRef[];
};

export function BlogPostHeroKicker({
  date,
  authorLabel,
  authors,
}: BlogPostHeroKickerProps) {
  const { lang } = useLang();
  const formattedDate = formatDisplayDate(date, lang);
  const hasAuthors = Boolean(authorLabel) || authors.length > 0;

  if (!hasAuthors) {
    return <>{formattedDate}</>;
  }

  return (
    <span className="blog-post-hero__kicker">
      <span>{formattedDate}</span>
      <span aria-hidden> · </span>
      <BlogAuthorMeta authors={authors} authorLabel={authorLabel} linkAuthors />
    </span>
  );
}

type BlogPostFooterProps = {
  relatedPaper: {
    title: string;
    href?: string;
    conference?: string;
    year?: string;
  } | null;
};

export function BlogPostFooter({ relatedPaper }: BlogPostFooterProps) {
  const { lang } = useLang();

  return (
    <>
      {relatedPaper ? (
        <aside className="blog-related-paper">
          <h2 className="blog-related-paper__heading">
            {pick(lang, "Related paper", "相关论文")}
          </h2>
          <a
            className="blog-related-paper__card"
            href={relatedPaper.href ?? "/publications"}
            target={relatedPaper.href ? "_blank" : undefined}
            rel={relatedPaper.href ? "noopener noreferrer" : undefined}
          >
            <span className="blog-related-paper__title">{relatedPaper.title}</span>
            {relatedPaper.conference || relatedPaper.year ? (
              <span className="blog-related-paper__venue">
                {[relatedPaper.conference, relatedPaper.year]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            ) : null}
          </a>
        </aside>
      ) : null}

      <footer className="blog-post-page__footer">
        <Link href="/blog" className="site-link site-link--back">
          {pick(lang, "← Back to blog", "← 返回博客")}
        </Link>
      </footer>
    </>
  );
}
