import type { TeamGroup } from "@/lib/content/paths";
import type { BlogChannelPlatform } from "@/types/lab";

export const NEWS_FILE_PATTERN = /\.(ya?ml|md)$/i;
export const MEMBER_INDEX_FILE = "index.md";
export const BLOG_INDEX_FILE = "index.md";
export const HOME_MODULE_FILE_PATTERN = /\.ya?ml$/i;

export const TEAM_PI_LABEL = "Principal Investigator";
export const TEAM_PI_LABEL_ZH = "实验室负责人";
export const TEAM_OPENINGS_LABEL = "Openings";
export const TEAM_OPENINGS_LABEL_ZH = "招生与招聘";

/** Team card meta prefix before `startDate` (team page only). */
export const TEAM_MEMBER_START_LABELS: Record<TeamGroup, string> = {
  postdocs: "Joined",
  phds: "Enrolled",
  masters: "Enrolled",
  undergrads: "Enrolled",
  interns: "Joined",
  alumni: "Enrolled",
};

export const TEAM_MEMBER_START_LABELS_ZH: Record<TeamGroup, string> = {
  postdocs: "入站",
  phds: "入学",
  masters: "入学",
  undergrads: "入学",
  interns: "加入",
  alumni: "届别",
};

export const TEAM_GROUP_LABELS: Record<TeamGroup, string> = {
  postdocs: "Postdoctoral Researchers",
  phds: "Ph.D. Students",
  masters: "Master's Students",
  undergrads: "Undergraduate Students",
  interns: "Visiting Students & Interns",
  alumni: "Alumni",
};

export const TEAM_GROUP_LABELS_ZH: Record<TeamGroup, string> = {
  postdocs: "博士后",
  phds: "博士研究生",
  masters: "硕士研究生",
  undergrads: "本科生",
  interns: "访问学生与实习生",
  alumni: "已毕业成员",
};

export const BLOG_CHANNEL_PLATFORM_ORDER: Record<BlogChannelPlatform, number> = {
  wechat: 0,
  x: 1,
  xiaohongshu: 2,
};
