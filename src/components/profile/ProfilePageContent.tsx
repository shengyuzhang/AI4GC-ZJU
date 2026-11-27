import ContentSection from "@/components/layout/ContentSection";
import MemberAvatar from "@/components/site/MemberAvatar";
import MemberMarkdown from "@/components/site/MemberMarkdown";
import LocalizedProfileBody from "@/components/profile/LocalizedProfileBody";
import PiProfileHero from "@/components/profile/PiProfileHero";
import HeroBanner from "@/components/HeroBanner";
import type { GitHubStarsMap } from "@/lib/github-stars";
import type { LinkItem, MemberProfile } from "@/types/lab";

type ProfilePageContentProps = {
  profile: MemberProfile;
  siteName: string;
  heroLinks: LinkItem[];
  githubStars: GitHubStarsMap;
  authorLinks?: Record<string, string>;
};

export default function ProfilePageContent({
  profile,
  siteName,
  heroLinks,
  githubStars,
  authorLinks,
}: ProfilePageContentProps) {
  const { member, segments, segmentsZh, group } = profile;
  const isPi = group === "pi";

  const enBody =
    segments.length > 0 ? (
      <MemberMarkdown
        segments={segments}
        githubStars={githubStars}
        authorLinks={authorLinks}
        variant={isPi ? "pi" : "member"}
      />
    ) : (
      <article className={`profile-markdown profile-markdown--${isPi ? "pi" : "member"}`}>
        <p className="profile-markdown-body__p">{member.bio}</p>
      </article>
    );

  const zhBody =
    segmentsZh && segmentsZh.length > 0 ? (
      <MemberMarkdown
        segments={segmentsZh}
        githubStars={githubStars}
        authorLinks={authorLinks}
        variant={isPi ? "pi" : "member"}
      />
    ) : undefined;

  if (isPi) {
    return (
      <main className="profile-route profile-route--pi">
        <PiProfileHero
          name={member.name}
          nameZh={member.nameZh}
          photo={member.photo}
          degree={member.degree}
          degreeZh={member.degreeZh}
          backgroundImage={member.heroBackground}
          tags={member.tags}
          links={heroLinks}
          email={member.email}
        />

        <ContentSection className="section-page-body section-page-body--profile section-page-body--profile-pi">
          <div className="profile-page profile-page--pi">
            <LocalizedProfileBody enContent={enBody} zhContent={zhBody} />
          </div>
        </ContentSection>
      </main>
    );
  }

  return (
    <main className="profile-route profile-route--member">
      <HeroBanner
        title={member.name}
        kicker={siteName}
        tags={member.tags}
        links={heroLinks}
        linkIcons
        email={member.email}
        compact
        lead={(
          <div className="hero-profile">
            <MemberAvatar src={member.photo} name={member.name} size="lg" />
          </div>
        )}
      />

      <ContentSection className="section-page-body section-page-body--profile section-page-body--profile-member">
        <div className="profile-page profile-page--member">
          <LocalizedProfileBody enContent={enBody} zhContent={zhBody} />
        </div>
      </ContentSection>
    </main>
  );
}
