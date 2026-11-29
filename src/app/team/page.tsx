import type { Metadata } from "next";
import TeamPageClient from "@/components/team/TeamPageClient";
import {
  TEAM_GROUP_LABELS,
  TEAM_GROUP_LABELS_ZH,
  TEAM_MEMBER_START_LABELS,
  TEAM_MEMBER_START_LABELS_ZH,
} from "@/lib/content/constants";
import { TEAM_GROUPS } from "@/lib/content/paths";
import { getTeamContent } from "@/lib/content";
import { buildListPageMetadata } from "@/lib/site/page-metadata";

export function generateMetadata(): Metadata {
  return buildListPageMetadata("team", "/team");
}

export default function TeamPage() {
  const team = getTeamContent();
  const groups = TEAM_GROUPS.map((group) => ({
    id: group,
    title: TEAM_GROUP_LABELS[group],
    titleZh: TEAM_GROUP_LABELS_ZH[group],
    startDateLabel: TEAM_MEMBER_START_LABELS[group],
    startDateLabelZh: TEAM_MEMBER_START_LABELS_ZH[group],
    members: team[group],
    compact: group === "alumni",
  }));

  return (
    <TeamPageClient
      pi={team.pi}
      groups={groups}
      openings={team.openings}
      openingsZh={team.openingsZh}
      openingsForm={team.openingsForm}
    />
  );
}
