"use client";

import Link from "next/link";
import MemberAvatar from "@/components/site/MemberAvatar";
import MemberEmail from "@/components/site/MemberEmail";
import MemberLinks from "@/components/site/MemberLinks";
import Tag from "@/components/site/Tag";
import { filterTeamCardMemberLinks } from "@/lib/content/member-blog-channels";
import { formatMemberStartMeta } from "@/lib/content/slug";
import { pick, useLang } from "@/lib/i18n/language-context";
import type { TeamMember } from "@/types/lab";

type TeamMemberCardProps = {
  member: TeamMember;
  startDateLabel?: string;
  startDateLabelZh?: string;
  featured?: boolean;
  compact?: boolean;
};

function memberMetaLine(
  member: TeamMember,
  lang: "en" | "zh",
  startDateLabel?: string,
  startDateLabelZh?: string,
): string | null {
  const parts: string[] = [];
  const degree = pick(lang, member.degree, member.degreeZh);
  const effectiveLabel = pick(lang, startDateLabel, startDateLabelZh);

  if (degree) {
    parts.push(degree);
  }

  if (member.startDate) {
    parts.push(formatMemberStartMeta(member.startDate, effectiveLabel, member.endDate));
  }

  return parts.length > 0 ? parts.join(" · ") : null;
}

function MemberTags({ tags }: { tags: string[] }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <div className="site-tag-list member-card__tags">
      {tags.map((tag) => (
        <Tag key={tag} label={tag} className="site-tag--brand" />
      ))}
    </div>
  );
}

function MemberCardHeader({
  displayName,
  email,
  metaLine,
  profileHref,
}: {
  displayName: string;
  email?: string;
  metaLine: string | null;
  profileHref: string | null;
}) {
  const titleBlock = (
    <>
      <h3 className="member-card__name">{displayName}</h3>
      {metaLine ? <p className="member-card__meta">{metaLine}</p> : null}
    </>
  );

  return (
    <header className="member-card__header">
      {profileHref ? (
        <Link href={profileHref} className="member-card__profile-link member-card__profile-link--header">
          {titleBlock}
        </Link>
      ) : (
        titleBlock
      )}
      {email ? (
        <MemberEmail email={email} className="member-card__header-email" />
      ) : null}
    </header>
  );
}

export default function TeamMemberCard({
  member,
  startDateLabel,
  startDateLabelZh,
  featured = false,
  compact = false,
}: TeamMemberCardProps) {
  const { lang } = useLang();
  const displayName = pick(lang, member.name, member.nameZh);
  const displayBio = pick(lang, member.bio, member.bioZh);
  const displayPlacement = pick(lang, member.placement, member.placementZh);
  const avatarSize = featured ? "lg" : compact ? "sm" : "md";
  const metaLine = memberMetaLine(member, lang, startDateLabel, startDateLabelZh);
  const profileHref = member.profile ? `/${member.profile}` : null;
  const cardLinks = filterTeamCardMemberLinks(member.links);
  const classNames = [
    "member-card",
    featured ? "member-card--featured" : "",
    compact ? "member-card--compact" : "",
    profileHref ? "member-card--has-profile" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const avatar = (
    <MemberAvatar src={member.photo} name={displayName} size={avatarSize} />
  );

  const detailsBlock = (
    <>
      <p className="member-card__bio">{displayBio}</p>
      {displayPlacement ? (
        <p className="member-card__placement">
          {pick(lang, "Now: ", "去向：")}
          {displayPlacement}
        </p>
      ) : null}
      {member.tags && member.tags.length > 0 ? <MemberTags tags={member.tags} /> : null}
    </>
  );

  return (
    <article className={classNames}>
      <div className="member-card__media">
        {profileHref ? (
          <Link
            href={profileHref}
            className="member-card__avatar-link"
            aria-label={lang === "zh" ? `查看 ${displayName} 主页` : `View ${displayName} profile`}
          >
            {avatar}
          </Link>
        ) : (
          avatar
        )}
      </div>
      <div className="member-card__body">
        <MemberCardHeader
          displayName={displayName}
          email={member.email}
          metaLine={metaLine}
          profileHref={profileHref}
        />
        {profileHref ? (
          <Link href={profileHref} className="member-card__profile-link member-card__profile-link--details">
            {detailsBlock}
          </Link>
        ) : (
          <div className="member-card__details">{detailsBlock}</div>
        )}
        {cardLinks.length > 0 ? (
          <div className="member-card__actions">
            <MemberLinks links={cardLinks} />
          </div>
        ) : null}
      </div>
    </article>
  );
}
