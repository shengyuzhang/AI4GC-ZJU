"use client";

import ContentSection from "@/components/layout/ContentSection";
import LinkChip from "@/components/site/LinkChip";
import TeamMemberCard from "@/components/site/TeamMemberCard";
import {
  TEAM_OPENINGS_LABEL,
  TEAM_OPENINGS_LABEL_ZH,
  TEAM_PI_LABEL,
  TEAM_PI_LABEL_ZH,
} from "@/lib/content/constants";
import { pick, useLang } from "@/lib/i18n/language-context";
import type { LinkItem, TeamMember } from "@/types/lab";

export type TeamGroupSection = {
  id: string;
  title: string;
  titleZh: string;
  startDateLabel: string;
  startDateLabelZh: string;
  members: TeamMember[];
  compact?: boolean;
};

type TeamPageClientProps = {
  pi: TeamMember;
  groups: TeamGroupSection[];
  openings: string | null;
  openingsZh?: string | null;
  openingsForm: LinkItem | null;
};

export default function TeamPageClient({
  pi,
  groups,
  openings,
  openingsZh,
  openingsForm,
}: TeamPageClientProps) {
  const { lang } = useLang();
  const openingsText = openings ? pick(lang, openings, openingsZh) : null;

  return (
    <main>
      <ContentSection className="section-page-body">
        <header className="projects-page__head">
          <h1 className="section-title-lg">{pick(lang, "Team", "研究团队")}</h1>
          <p className="projects-page__lead">
            {pick(
              lang,
              "Faculty, researchers, and students of AI4GC Lab at the School of Software Technology, Zhejiang University.",
              "浙江大学软件学院生成计算实验室（AI4GC Lab）教师、研究人员与学生。",
            )}
          </p>
        </header>

        <section className="research-group">
          <h2 className="section-title-lg">{pick(lang, TEAM_PI_LABEL, TEAM_PI_LABEL_ZH)}</h2>
          <TeamMemberCard member={pi} featured />
        </section>

        {groups.map((group) =>
          group.members.length > 0 ? (
            <section key={group.id} className="research-group">
              <h2 className="section-title-lg">{pick(lang, group.title, group.titleZh)}</h2>
              <ul className={`member-grid${group.compact ? " member-grid--dense" : ""}`}>
                {group.members.map((member) => (
                  <li key={member.id} className="member-grid__item">
                    <TeamMemberCard
                      member={member}
                      startDateLabel={group.startDateLabel}
                      startDateLabelZh={group.startDateLabelZh}
                      compact={group.compact}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}

        {openingsText ? (
          <section className="research-group">
            <h2 className="section-title-lg">
              {pick(lang, TEAM_OPENINGS_LABEL, TEAM_OPENINGS_LABEL_ZH)}
            </h2>
            <p className="prose-copy prose-copy--muted">{openingsText}</p>
            {openingsForm ? (
              <div className="site-link-chip-list">
                <LinkChip link={openingsForm} />
              </div>
            ) : null}
          </section>
        ) : null}
      </ContentSection>
    </main>
  );
}
