"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import LinkChip from "@/components/site/LinkChip";
import SegmentedControl from "@/components/site/SegmentedControl";
import Tag from "@/components/site/Tag";
import { pick, useLang } from "@/lib/i18n/language-context";
import {
  localizedProjectTagFilterLabels,
  localizedProjectTagLabel,
  sortProjectTags,
} from "@/lib/i18n/localize-home";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/initials";
import {
  motionEase,
  motionListEnter,
  motionListExit,
  motionListItemTransition,
  motionListShow,
  motionRevealEnter,
  motionRevealShow,
  motionDuration,
} from "@/lib/motion";
import type { GitHubStarsMap } from "@/lib/github-stars";
import type { HomeProject } from "@/types/lab";

const ALL_FILTER = "all";
// Fixed page size (divisible by 1, 2, 3, and 4 columns) prevents SSR→hydration CLS jumps.
const PROJECT_PAGE_SIZE = 12;

type ProjectsPanelProps = {
  projects: HomeProject[];
  githubStars: GitHubStarsMap;
};

function collectTags(projects: HomeProject[]): string[] {
  const tags = new Set<string>();
  for (const project of projects) {
    for (const tag of project.tags ?? []) {
      tags.add(tag);
    }
  }
  return sortProjectTags(Array.from(tags));
}

type ProjectCardProps = {
  project: HomeProject;
  githubStars: GitHubStarsMap;
};

function ProjectPrimaryLink({
  href,
  className,
  ariaLabel,
  children,
}: {
  href?: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  if (!href) {
    return <>{children}</>;
  }
  const external = /^https?:\/\//i.test(href);
  if (external) {
    return (
      <a
        href={href}
        className={className}
        aria-label={ariaLabel}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}

function ProjectCardVisual({ project }: { project: HomeProject }) {
  const [failed, setFailed] = useState(false);
  const imageSrc = project.image;
  const alt = project.imageAlt ?? `${project.name} preview`;
  const showFallback = !imageSrc || failed;

  return (
    <div
      className={cn("project-card__visual", showFallback && "project-card__visual--fallback")}
    >
      {showFallback ? (
        <span className="project-card__fallback-initials" aria-hidden="true">
          {getInitials(project.name)}
        </span>
      ) : (
        <Image
          src={imageSrc}
          alt={alt}
          fill
          className={cn(
            "project-card__cover",
            project.imageFit === "contain" && "project-card__cover--contain",
          )}
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function ProjectCard({ project, githubStars }: ProjectCardProps) {
  const { lang } = useLang();
  const englishTags = project.tags ?? [];
  const primaryHref = project.links[0]?.href;

  return (
    <article className="project-card">
      <ProjectPrimaryLink
        href={primaryHref}
        className="project-card__visual-link"
        ariaLabel={primaryHref ? project.name : undefined}
      >
        <ProjectCardVisual project={project} />
      </ProjectPrimaryLink>
      <div className="project-card__body">
        <div className="project-card__intro">
          <h3 className="project-card__name">
            <ProjectPrimaryLink href={primaryHref} className="site-link--title">
              {project.name}
            </ProjectPrimaryLink>
          </h3>
          {project.period ? <p className="project-card__period">{project.period}</p> : null}
        </div>
        {project.desc ? <p className="project-card__desc">{project.desc}</p> : null}
        {englishTags.length > 0 || project.links.length > 0 ? (
          <footer className="project-card__footer">
            {englishTags.length > 0 ? (
              <div className="site-tag-list project-card__tags">
                {englishTags.map((tag) => (
                  <Tag key={tag} label={localizedProjectTagLabel(project, tag, lang)} />
                ))}
              </div>
            ) : null}
            {project.links.length > 0 ? (
              <div className="site-link-chip-list project-card__links">
                {project.links.map((link) => (
                  <LinkChip key={link.href} link={link} githubStars={githubStars} />
                ))}
              </div>
            ) : null}
          </footer>
        ) : null}
      </div>
    </article>
  );
}

export default function ProjectsPanel({ projects, githubStars }: ProjectsPanelProps) {
  const { lang } = useLang();
  const reduceMotion = useReducedMotion();
  const tags = useMemo(() => collectTags(projects), [projects]);
  const [activeTag, setActiveTag] = useState<string>(ALL_FILTER);
  const [page, setPage] = useState(0);
  const effectiveActiveTag =
    activeTag === ALL_FILTER || tags.includes(activeTag) ? activeTag : ALL_FILTER;

  const tagFilterLabels = useMemo(
    () => localizedProjectTagFilterLabels(projects, tags, lang),
    [projects, tags, lang],
  );

  const filterOptions = useMemo(
    () => [
      { value: ALL_FILTER, label: pick(lang, "All", "全部") },
      ...tags.map((tag) => ({ value: tag, label: tagFilterLabels.get(tag) ?? tag })),
    ],
    [tags, lang, tagFilterLabels],
  );

  const filteredProjects = useMemo(() => {
    if (effectiveActiveTag === ALL_FILTER) {
      return projects;
    }
    return projects.filter((project) => (project.tags ?? []).includes(effectiveActiveTag));
  }, [effectiveActiveTag, projects]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PROJECT_PAGE_SIZE));
  const pageIndex = Math.min(page, totalPages - 1);

  const visibleProjects = useMemo(() => {
    const start = pageIndex * PROJECT_PAGE_SIZE;
    return filteredProjects.slice(start, start + PROJECT_PAGE_SIZE);
  }, [filteredProjects, pageIndex]);

  const canGoPrevious = pageIndex > 0;
  const canGoNext = pageIndex < totalPages - 1;

  function handleTagChange(value: string) {
    setActiveTag(value);
    setPage(0);
  }

  return (
    <div className="projects-panel">
      {tags.length > 0 ? (
        <div className="projects-panel__toolbar">
          <SegmentedControl
            value={effectiveActiveTag}
            options={filterOptions}
            onChange={handleTagChange}
            ariaLabel={pick(lang, "Filter projects by topic", "按主题筛选项目")}
            className="projects-panel__filters"
          />
        </div>
      ) : null}
      <div className="projects-panel__stage">
        <AnimatePresence mode="wait" initial={false}>
          {visibleProjects.length > 0 ? (
            <motion.ul
              key={`project-grid-${effectiveActiveTag}-${pageIndex}`}
              className="project-grid"
              layout
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : motionDuration.fast, ease: motionEase }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleProjects.map((project, index) => (
                  <motion.li
                    key={project.id}
                    className="project-grid__item"
                    layout
                    initial={reduceMotion ? false : motionListEnter}
                    animate={motionListShow}
                    exit={
                      reduceMotion
                        ? undefined
                        : { ...motionListExit, transition: { duration: motionDuration.fast } }
                    }
                    transition={motionListItemTransition(index, reduceMotion)}
                  >
                    <ProjectCard project={project} githubStars={githubStars} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          ) : (
            <motion.p
              key="empty"
              className="projects-panel__empty"
              initial={reduceMotion ? false : motionRevealEnter}
              animate={motionRevealShow}
              exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{
                duration: reduceMotion ? 0 : motionDuration.normal,
                ease: motionEase,
              }}
            >
              {pick(lang, "No projects match this filter.", "没有符合该筛选条件的项目。")}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      {totalPages > 1 ? (
        <nav
          className="section-actions section-actions--pagination projects-panel__pagination"
          aria-label={pick(lang, "Projects pagination", "项目翻页")}
        >
          <button
            type="button"
            className="hero-button hero-button--secondary"
            disabled={!canGoPrevious}
            onClick={() => setPage((current) => current - 1)}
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
            onClick={() => setPage((current) => current + 1)}
          >
            {pick(lang, "Next", "下一页")}
          </button>
        </nav>
      ) : null}
    </div>
  );
}
