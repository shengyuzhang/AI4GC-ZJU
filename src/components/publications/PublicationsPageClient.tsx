"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import ContentSection from "@/components/layout/ContentSection";
import PublicationEntry from "@/components/site/PublicationEntry";
import SegmentedControl from "@/components/site/SegmentedControl";
import { pick, useLang, type Lang } from "@/lib/i18n/language-context";
import { isPreprintVenue, publicationYear } from "@/lib/publications-utils";
import type { GitHubStarsMap } from "@/lib/github-stars";
import type { PublicationItem } from "@/types/lab";

const ALL = "all";
const SELECTED = "selected";
const BEFORE = "before";
const CURRENT_YEAR = new Date().getFullYear();

const TOPIC_ORDER = [
  "Visual & Multimodal Generation",
  "Multimodal Agents & GUI",
  "Efficient Inference & KV Cache",
  "Device-Cloud & Collaboration",
  "Multimodal Learning & Applications",
] as const;

const TOPIC_LABELS_ZH: Record<string, string> = {
  "Visual & Multimodal Generation": "视觉与多模态生成",
  "Multimodal Agents & GUI": "多模态与终端智能体",
  "Efficient Inference & KV Cache": "高效推理与 KV 缓存",
  "Device-Cloud & Collaboration": "端云协同与高效微调",
  "Multimodal Learning & Applications": "多模态理解与应用",
};

function sortTopics(topics: string[]): string[] {
  return [...topics].sort((a, b) => {
    const ia = TOPIC_ORDER.indexOf(a as (typeof TOPIC_ORDER)[number]);
    const ib = TOPIC_ORDER.indexOf(b as (typeof TOPIC_ORDER)[number]);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
}

type PublicationsPageClientProps = {
  publications: PublicationItem[];
  authorLinks: Record<string, string>;
  githubStars: GitHubStarsMap;
  scholarUrl?: string;
  dblpUrl?: string;
};

export default function PublicationsPageClient({
  publications,
  authorLinks,
  githubStars,
  scholarUrl,
  dblpUrl,
}: PublicationsPageClientProps) {
  const { lang } = useLang();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<string>(ALL);
  const [year, setYear] = useState<string>(ALL);
  const [topic, setTopic] = useState<string>(ALL);

  // Deep links like /publications?focus=<cite-key> center the target entry and
  // briefly highlight it, expanding any collapsed year section first.
  const searchParams = useSearchParams();
  const focusId = searchParams.get("focus");
  useEffect(() => {
    if (!focusId) return;
    let raf = 0;
    let timeout = 0;
    const focus = (remaining: number) => {
      const target = document.getElementById(focusId);
      if (!target) {
        if (remaining > 0) raf = requestAnimationFrame(() => focus(remaining - 1));
        return;
      }
      for (let node = target.parentElement; node; node = node.parentElement) {
        if (node instanceof HTMLDetailsElement) node.open = true;
      }
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.classList.remove("publication-entry--flash");
      void target.offsetWidth;
      target.classList.add("publication-entry--flash");
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => target.classList.remove("publication-entry--flash"), 3000);
    };
    focus(40);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timeout);
    };
  }, [focusId]);

  const maxYear = useMemo(() => {
    const pubYears = publications
      .map((pub) => publicationYear(pub.venue))
      .filter((y) => y > 0);
    return Math.max(CURRENT_YEAR, ...pubYears);
  }, [publications]);

  const oldBoundary = maxYear - 3;
  const recentYears = useMemo(
    () => [maxYear, maxYear - 1, maxYear - 2, maxYear - 3],
    [maxYear],
  );

  const hasSelected = useMemo(
    () => publications.some((pub) => pub.selected),
    [publications],
  );

  const topics = useMemo(() => {
    const set = new Set<string>();
    for (const pub of publications) {
      for (const t of pub.topics) {
        if (!/^others$/i.test(t)) {
          set.add(t);
        }
      }
    }
    return sortTopics([...set]);
  }, [publications]);

  // Search + scope + topic filtering (year handled separately via buckets).
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publications.filter((pub) => {
      if (scope === SELECTED && !pub.selected) return false;
      if (topic !== ALL && !pub.topics.includes(topic)) return false;
      if (q && !`${pub.title} ${pub.authors} ${pub.venue}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [publications, query, scope, topic]);

  const visible = useMemo(() => {
    return filtered.filter((pub) => {
      if (year === ALL) return true;
      const y = publicationYear(pub.venue);
      if (year === BEFORE) return y > 0 && y < oldBoundary;
      return String(y) === year;
    });
  }, [filtered, year, oldBoundary]);

  const atYear = (items: PublicationItem[], y: number) =>
    items.filter((p) => publicationYear(p.venue) === y);
  const beforeItems = visible.filter((p) => {
    const y = publicationYear(p.venue);
    return y > 0 && y < oldBoundary;
  });

  const filterActive = query.trim() !== "" || scope !== ALL || topic !== ALL || year !== ALL;
  const beforeLabel = pick(lang, `Before ${oldBoundary}`, `${oldBoundary} 年之前`);

  const scopeOptions = [
    { value: ALL, label: pick(lang, "All", "全部") },
    { value: SELECTED, label: pick(lang, "Selected", "代表作") },
  ];

  const yearOptions = [
    { value: ALL, label: pick(lang, "All", "全部") },
    ...recentYears.map((y) => ({ value: String(y), label: String(y) })),
    { value: BEFORE, label: beforeLabel },
  ];

  const topicOptions = [
    { value: ALL, label: pick(lang, "All", "全部") },
    ...topics.map((t) => ({ value: t, label: pick(lang, t, TOPIC_LABELS_ZH[t]) })),
  ];

  const renderEntry = (pub: PublicationItem) => (
    <PublicationEntry key={pub.id} pub={pub} githubStars={githubStars} authorLinks={authorLinks} />
  );

  const hasAny = visible.length > 0;

  return (
    <main>
      <ContentSection className="section-page-body">
        <header className="projects-page__head">
          <h1 className="section-title-lg">{pick(lang, "Publications", "学术论文")}</h1>
          <p className="projects-page__lead">
            {pick(
              lang,
              "Peer-reviewed conference papers, journal articles, and recent preprints from AI4GC Lab.",
              "AI4GC 实验室发表的国际会议、期刊论文及最新预印本。",
            )}
          </p>
        </header>

        {scholarUrl || dblpUrl ? (
          <p className="publications-also-on">
            <span className="publications-also-on__label">
              {pick(lang, "Full, up-to-date list also on", "完整最新论文列表亦可查阅")}
            </span>
            {scholarUrl ? (
              <a
                href={scholarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="publications-also-on__link"
              >
                Google Scholar ↗
              </a>
            ) : null}
            {dblpUrl ? (
              <a
                href={dblpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="publications-also-on__link"
              >
                DBLP ↗
              </a>
            ) : null}
          </p>
        ) : null}

        <div className="publications-toolbar">
          <div className="publications-search">
            <svg className="publications-search__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.2-3.2" />
            </svg>
            <input
              type="search"
              className="publications-search__input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={pick(lang, "Search title, author, or venue…", "搜索论文标题、作者或会议/期刊…")}
              aria-label={pick(lang, "Search publications", "搜索论文")}
            />
          </div>
          <div className="publications-toolbar__filters">
            {hasSelected ? (
              <SegmentedControl
                value={scope}
                options={scopeOptions}
                onChange={setScope}
                ariaLabel={pick(lang, "Filter publications by selection", "筛选代表作或全部论文")}
              />
            ) : null}
            <SegmentedControl
              value={year}
              options={yearOptions}
              onChange={setYear}
              ariaLabel={pick(lang, "Filter publications by year", "按年份筛选论文")}
            />
            {topics.length > 0 ? (
              <SegmentedControl
                value={topic}
                options={topicOptions}
                onChange={setTopic}
                ariaLabel={pick(lang, "Filter publications by topic", "按研究方向筛选论文")}
              />
            ) : null}
          </div>
        </div>

        <div className="publications-list">
          {year === ALL ? (
            <>
              <SplitYearSection
                label={String(maxYear)}
                items={atYear(visible, maxYear)}
                lang={lang}
                render={renderEntry}
              />
              <SplitYearSection
                label={String(maxYear - 1)}
                items={atYear(visible, maxYear - 1)}
                lang={lang}
                render={renderEntry}
              />
              <CollapsibleYear
                label={String(maxYear - 2)}
                items={atYear(visible, maxYear - 2)}
                open={filterActive}
                lang={lang}
                render={renderEntry}
              />
              <CollapsibleYear
                label={String(maxYear - 3)}
                items={atYear(visible, maxYear - 3)}
                open={filterActive}
                lang={lang}
                render={renderEntry}
              />
              <CollapsibleYear
                label={beforeLabel}
                items={beforeItems}
                open={filterActive}
                lang={lang}
                render={renderEntry}
              />
            </>
          ) : year === BEFORE ? (
            <SplitYearSection
              label={beforeLabel}
              items={beforeItems}
              lang={lang}
              render={renderEntry}
            />
          ) : (
            <SplitYearSection label={year} items={visible} lang={lang} render={renderEntry} />
          )}
        </div>

        {!hasAny ? (
          <p className="publications-empty">
            {pick(lang, "No publications match your filters.", "没有符合筛选条件的论文。")}
          </p>
        ) : null}
      </ContentSection>
    </main>
  );
}

function SplitYearSection({
  label,
  items,
  lang,
  render,
}: {
  label: string;
  items: PublicationItem[];
  lang: Lang;
  render: (pub: PublicationItem) => ReactNode;
}) {
  if (items.length === 0) {
    return null;
  }
  const preprints = items.filter((p) => isPreprintVenue(p.venue));
  const published = items.filter((p) => !isPreprintVenue(p.venue));

  return (
    <section className="publication-year-group">
      <h2 className="publication-year-group__heading">{label}</h2>
      {preprints.length === 0 ? (
        published.map(render)
      ) : (
        <>
          {published.length > 0 ? (
            <div className="publication-subgroup">
              <h3 className="publication-subgroup__heading">
                {pick(lang, "Published", "正式发表")}
              </h3>
              {published.map(render)}
            </div>
          ) : null}
          <div className="publication-subgroup">
            <h3 className="publication-subgroup__heading">
              {pick(lang, "Preprints", "预印本")}
            </h3>
            {preprints.map(render)}
          </div>
        </>
      )}
    </section>
  );
}

function CollapsibleYear({
  label,
  items,
  open,
  lang,
  render,
}: {
  label: string;
  items: PublicationItem[];
  open: boolean;
  lang: Lang;
  render: (pub: PublicationItem) => ReactNode;
}) {
  if (items.length === 0) {
    return null;
  }
  return (
    <details className="publication-collapse" open={open}>
      <summary className="publication-collapse__summary">
        <span className="publication-collapse__chevron" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </span>
        <span className="publication-collapse__label">{label}</span>
        <span className="publication-collapse__count">
          {pick(lang, `${items.length} papers`, `${items.length} 篇`)}
        </span>
      </summary>
      <div className="publication-collapse__body">{items.map(render)}</div>
    </details>
  );
}
