"use client";

import Link from "next/link";
import Image from "next/image";
import BlogAuthorMeta from "@/components/blog/BlogAuthorMeta";
import Tag from "@/components/site/Tag";
import { formatDisplayDate, newsDateTimeAttr } from "@/lib/content/date";
import { useLang } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils";
import type { BlogPost } from "@/types/lab";

const blogThumbSizes = "(min-width: 720px) 15rem, 100vw";
const VENUE_TAG_RE =
  /\b(?:ICLR|ICML|NeurIPS|CVPR|ICCV|ECCV|ACL|EMNLP|EACL|KDD|WWW|AAAI|IJCAI|ACM MM)\s+20\d{2}(?:\s+Findings)?\b/i;

type BlogListItemProps = {
  post: BlogPost;
};

export default function BlogListItem({ post }: BlogListItemProps) {
  const { lang } = useLang();
  const href = `/blog/${post.id}`;
  const hasAuthors = post.authors.length > 0 || Boolean(post.author);
  const venueLabel =
    post.tags.find((tag) => VENUE_TAG_RE.test(tag)) ??
    post.desc?.match(VENUE_TAG_RE)?.[0];
  const displayTags = post.tags.filter((tag) => !VENUE_TAG_RE.test(tag));

  return (
    <article className="blog-card-article">
      <div className={cn("blog-card", post.cover && "blog-card--with-cover")}>
        <div className="blog-card__body">
          <div className="blog-card__meta-row">
            {venueLabel ? <span className="blog-card__venue-pill">{venueLabel}</span> : null}
            <p className="blog-card__meta">
              <time dateTime={newsDateTimeAttr(post.date)}>{formatDisplayDate(post.date, lang)}</time>
              {hasAuthors ? (
                <>
                  <span aria-hidden> · </span>
                  <BlogAuthorMeta authors={post.authors} authorLabel={post.author} linkAuthors />
                </>
              ) : null}
            </p>
          </div>

          <h3 className="blog-card__title">
            <Link href={href} className="blog-card__title-link">
              {post.title}
            </Link>
          </h3>

          {post.desc ? <p className="blog-card__desc">{post.desc}</p> : null}

          {displayTags.length > 0 ? (
            <div className="site-tag-list blog-card__tags">
              {displayTags.map((tag) => (
                <Tag key={tag} label={tag} />
              ))}
            </div>
          ) : null}
        </div>

        {post.cover ? (
          <Link href={href} className="blog-card__media" aria-label={post.title} tabIndex={-1}>
            <Image
              src={post.cover}
              alt={post.coverAlt ?? ""}
              fill
              className="blog-card__cover"
              sizes={blogThumbSizes}
              aria-hidden={!post.coverAlt}
            />
          </Link>
        ) : null}
      </div>
    </article>
  );
}
