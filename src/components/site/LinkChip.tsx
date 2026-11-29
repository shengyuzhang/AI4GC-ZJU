"use client";

import Link from "next/link";
import LinkBrandIcon, { detectLinkPlatform } from "@/components/site/LinkBrandIcon";
import { formatStarCount, getGitHubStars, isGitHubRepoRootHref } from "@/lib/github-stars";
import { isMailtoLink } from "@/lib/content/member-email";
import { pick, useLang } from "@/lib/i18n/language-context";
import type { GitHubStarsMap } from "@/lib/github-stars";
import type { LinkItem } from "@/types/lab";

type LinkChipProps = {
  link: LinkItem;
  githubStars?: GitHubStarsMap;
  /** Show a recognizable platform icon (Scholar/GitHub/DBLP/LinkedIn/Homepage) before the label. */
  showIcon?: boolean;
};

function isExternalLink(href: string, external?: boolean): boolean {
  if (external != null) return external;
  if (isMailtoLink(href)) return false;
  return /^https?:\/\//.test(href);
}

export default function LinkChip({ link, githubStars = {}, showIcon = false }: LinkChipProps) {
  const { lang } = useLang();
  const external = isExternalLink(link.href, link.external);
  const label = pick(lang, link.label, link.labelZh);
  const stars = isGitHubRepoRootHref(link.href)
    ? getGitHubStars(link.href, githubStars)
    : undefined;
  const hasIcon = showIcon && detectLinkPlatform(link.label, link.href) !== null;

  const inner = (
    <>
      {hasIcon ? (
        <span className="site-link-chip__icon" aria-hidden="true">
          <LinkBrandIcon label={link.label} href={link.href} />
        </span>
      ) : null}
      <span className="site-link-chip__label">{label}</span>
      {stars != null ? (
        <span
          className="site-link-chip__stars"
          aria-label={pick(lang, `${stars} project stars`, `${stars} 个星标`)}
        >
          <span className="site-link-chip__star-icon" aria-hidden="true">
            ★
          </span>
          {formatStarCount(stars)}
        </span>
      ) : null}
    </>
  );

  if (!external && link.href.startsWith("/")) {
    return (
      <Link href={link.href} className="site-link-chip">
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={link.href}
      className="site-link-chip"
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
    >
      {inner}
    </a>
  );
}
