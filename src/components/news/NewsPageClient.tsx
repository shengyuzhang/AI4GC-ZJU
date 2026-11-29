"use client";

import { useMemo, useState } from "react";
import ContentSection from "@/components/layout/ContentSection";
import NewsFeed from "@/components/site/NewsFeed";
import SegmentedControl from "@/components/site/SegmentedControl";
import { parseNewsDateKey } from "@/lib/content/date";
import { pick, useLang } from "@/lib/i18n/language-context";
import { localizeNews } from "@/lib/i18n/localize-home";
import type { GitHubStarsMap } from "@/lib/github-stars";
import type { NewsItem } from "@/types/lab";

type NewsPageClientProps = {
  newsItems: NewsItem[];
  visibleCount: number;
  githubStars: GitHubStarsMap;
};

export default function NewsPageClient({ newsItems, visibleCount, githubStars }: NewsPageClientProps) {
  const { lang } = useLang();
  const [page, setPage] = useState(0);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const localizedItems = useMemo(() => localizeNews(newsItems, lang), [newsItems, lang]);

  const sortOptions = [
    { value: "newest" as const, label: pick(lang, "Newest first", "最新优先") },
    { value: "oldest" as const, label: pick(lang, "Oldest first", "最早优先") },
  ];

  const sortedItems = useMemo(() => {
    return [...localizedItems].sort((a, b) => {
      return sortOrder === "newest"
        ? parseNewsDateKey(b.date) - parseNewsDateKey(a.date)
        : parseNewsDateKey(a.date) - parseNewsDateKey(b.date);
    });
  }, [sortOrder, localizedItems]);

  const totalPages = Math.max(1, Math.ceil(sortedItems.length / visibleCount));
  const pageIndex = Math.min(page, totalPages - 1);

  const items = useMemo(() => {
    const start = pageIndex * visibleCount;
    return sortedItems.slice(start, start + visibleCount);
  }, [pageIndex, sortedItems, visibleCount]);

  const canGoPrevious = pageIndex > 0;
  const canGoNext = pageIndex < totalPages - 1;

  function handleSortChange(value: "newest" | "oldest") {
    setSortOrder(value);
    setPage(0);
  }

  function goToPage(nextPage: number) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main>
      <ContentSection className="section-page-body">
        <header className="projects-page__head">
          <h1 className="section-title-lg">{pick(lang, "News", "最新动态")}</h1>
          <p className="projects-page__lead">
            {pick(
              lang,
              "Announcements, paper acceptances, releases, and lab milestones from AI4GC Lab.",
              "AI4GC 实验室近期论文录用、开源发布与重要研究进展。",
            )}
          </p>
        </header>

        <div className="section-toolbar section-toolbar--controls">
          <SegmentedControl
            value={sortOrder}
            options={sortOptions}
            onChange={handleSortChange}
            ariaLabel={pick(lang, "Sort news by date", "按时间排序动态")}
          />
        </div>
        <NewsFeed items={items} githubStars={githubStars} compact />
        {totalPages > 1 ? (
          <nav
            className="section-actions section-actions--pagination"
            aria-label={pick(lang, "News pagination", "动态分页")}
          >
            <button
              type="button"
              className="hero-button hero-button--secondary"
              disabled={!canGoPrevious}
              onClick={() => goToPage(pageIndex - 1)}
            >
              {pick(lang, "Previous", "上一页")}
            </button>
            <span className="section-actions__page">
              {pageIndex + 1} / {totalPages}
            </span>
            <button
              type="button"
              className="hero-button hero-button--secondary"
              disabled={!canGoNext}
              onClick={() => goToPage(pageIndex + 1)}
            >
              {pick(lang, "Next", "下一页")}
            </button>
          </nav>
        ) : null}
      </ContentSection>
    </main>
  );
}
