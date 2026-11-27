"use client";

import { useMemo, useState } from "react";
import ContentSection from "@/components/layout/ContentSection";
import BlogListItem from "@/components/blog/BlogListItem";
import SegmentedControl from "@/components/site/SegmentedControl";
import { parseNewsDateKey } from "@/lib/content/date";
import { pick, useLang } from "@/lib/i18n/language-context";
import type { BlogPost } from "@/types/lab";

type BlogPageClientProps = {
  posts: BlogPost[];
  visibleCount: number;
};

export default function BlogPageClient({ posts, visibleCount }: BlogPageClientProps) {
  const { lang } = useLang();
  const [page, setPage] = useState(0);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const sortOptions = [
    { value: "newest" as const, label: pick(lang, "Newest first", "最新优先") },
    { value: "oldest" as const, label: pick(lang, "Oldest first", "最早优先") },
  ];

  const sortedPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      return sortOrder === "newest"
        ? parseNewsDateKey(b.date) - parseNewsDateKey(a.date)
        : parseNewsDateKey(a.date) - parseNewsDateKey(b.date);
    });
  }, [sortOrder, posts]);

  const totalPages = Math.max(1, Math.ceil(sortedPosts.length / visibleCount));
  const pageIndex = Math.min(page, totalPages - 1);

  const items = useMemo(() => {
    const start = pageIndex * visibleCount;
    return sortedPosts.slice(start, start + visibleCount);
  }, [pageIndex, sortedPosts, visibleCount]);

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
        <div className="blog-page">
          <header className="projects-page__head">
            <h1 className="section-title-lg">{pick(lang, "Blog", "研究博客")}</h1>
            <p className="projects-page__lead">
              {pick(
                lang,
                "Research notes, paper walkthroughs, and technical deep dives written by AI4GC Lab authors.",
                "来自 AI4GC 实验室研究者的论文解读、方法剖析与科研随笔。",
              )}
            </p>
          </header>

          <div className="section-toolbar section-toolbar--controls">
            <SegmentedControl
              value={sortOrder}
              options={sortOptions}
              onChange={handleSortChange}
              ariaLabel={pick(lang, "Sort blog posts by date", "按发布时间排序文章")}
            />
          </div>
          <div className="blog-feed blog-feed--cards">
            {items.map((post) => (
              <BlogListItem key={post.id} post={post} />
            ))}
          </div>
          {totalPages > 1 ? (
            <nav
              className="section-actions section-actions--pagination"
              aria-label={pick(lang, "Blog pagination", "博客分页")}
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
        </div>
      </ContentSection>
    </main>
  );
}
