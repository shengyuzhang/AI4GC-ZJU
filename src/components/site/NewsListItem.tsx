"use client";

import Image from "next/image";
import Link from "next/link";
import LinkChip from "@/components/site/LinkChip";
import { formatDisplayDate, newsDateTimeAttr } from "@/lib/content/date";
import { getNewsLinks } from "@/lib/content/news-links";
import { useLang } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils";
import type { GitHubStarsMap } from "@/lib/github-stars";
import type { NewsItem } from "@/types/lab";

const newsThumbSizes = "(min-width: 768px) 14rem, 100vw";

function resolveNewsImage(image: NewsItem["image"]): string | undefined {
  const trimmed = image?.trim();
  return trimmed ? trimmed : undefined;
}

type NewsListItemProps = {
  item: NewsItem;
  showTitleLink?: boolean;
  compact?: boolean;
  githubStars?: GitHubStarsMap;
};

export default function NewsListItem({
  item,
  showTitleLink = true,
  compact = false,
  githubStars,
}: NewsListItemProps) {
  const { lang } = useLang();
  const titleHref = showTitleLink && item.href ? item.href : undefined;
  const isExternalTitle = titleHref ? /^https?:\/\//i.test(titleHref) : false;
  const hasTitle = Boolean(item.title);
  const links = getNewsLinks(item);
  const imageSrc = resolveNewsImage(item.image);
  const hasMedia = Boolean(imageSrc);
  const typeSlug =
    item.typeSlug ??
    (item.type
      ? item.type.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
      : undefined);

  const badgeEl = item.type ? (
    <span
      className={cn(
        "site-news-item__badge",
        !imageSrc && "site-news-item__badge--inline",
        typeSlug && `site-news-item__badge--${typeSlug}`,
      )}
    >
      {item.type}
    </span>
  ) : null;

  return (
    <article
      className={cn(
        "site-news-item",
        hasMedia && "site-news-item--with-media",
        compact && "site-news-item--compact",
      )}
    >
      <time className="site-news-item__date" dateTime={newsDateTimeAttr(item.date)}>
        {formatDisplayDate(item.date, lang)}
      </time>
      <div className="site-news-item__main">
        {imageSrc ? (
          <div className="site-news-item__media">
            <Image
              src={imageSrc}
              alt={item.imageAlt ?? item.title ?? "News preview"}
              fill
              className="site-news-item__cover"
              sizes={newsThumbSizes}
            />
            {badgeEl}
          </div>
        ) : null}
        <div className="site-news-item__body">
          {!imageSrc && badgeEl ? (
            <div className="site-news-item__badge-row">{badgeEl}</div>
          ) : null}
          {hasTitle ? (
            titleHref ? (
              isExternalTitle ? (
                <a
                  href={titleHref}
                  className="site-news-item__title site-link site-link--title"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.title}
                </a>
              ) : (
                <Link href={titleHref} className="site-news-item__title site-link site-link--title">
                  {item.title}
                </Link>
              )
            ) : (
              <h3 className="site-news-item__title">{item.title}</h3>
            )
          ) : (
            <p className="site-news-item__title site-news-item__title--plain">{item.desc}</p>
          )}
          {hasTitle && item.desc ? <p className="site-news-item__desc">{item.desc}</p> : null}
          {links.length > 0 ? (
            <div className="site-link-chip-list site-news-item__links">
              {links.map((link) => (
                <LinkChip key={`${link.label}-${link.href}`} link={link} githubStars={githubStars} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
