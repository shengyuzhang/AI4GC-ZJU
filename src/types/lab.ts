export type LinkItem = {
  label: string;
  /** Optional Chinese label, shown when the site language is set to 中文. */
  labelZh?: string;
  href: string;
  external?: boolean;
};

export type BlogChannelPlatform = "wechat" | "x" | "xiaohongshu";

export type BlogChannel = {
  label: string;
  href: string;
  platform: BlogChannelPlatform;
  desc?: string;
};

/** Team member link — profile pages, social accounts, personal sites. */
export type MemberLink = LinkItem & {
  kind?: "profile" | "social" | "website" | "blog-channel";
  /** Optional one-line note shown on the profile Blog channel card. */
  desc?: string;
};

export type NewsItem = {
  id: string;
  date: string;
  title: string;
  titleZh?: string;
  desc?: string;
  descZh?: string;
  href?: string;
  featured?: boolean;
  /** Short category label shown as a badge on the news image (e.g. "Paper", "Open Source"). */
  type?: string;
  typeZh?: string;
  /** Stable slug for the badge colour, derived from the English `type` during localization. */
  typeSlug?: string;
  image?: string;
  imageAlt?: string;
  links: LinkItem[];
};

export type BlogAuthorRef = {
  id: string;
  name: string;
  profileHref?: string;
};

/** Prominent resource buttons shown near the top of a blog post. */
export type BlogResourceKind = "paper" | "code" | "xiaohongshu" | "wechat" | "website";

export type BlogResourceLink = {
  kind: BlogResourceKind;
  href: string;
  label: string;
  labelZh?: string;
};

export type BlogPost = {
  id: string;
  title: string;
  date: string;
  desc: string;
  author?: string;
  authors: BlogAuthorRef[];
  links: BlogResourceLink[];
  tags: string[];
  cover?: string;
  coverAlt?: string;
  body: string;
};

export type HomeHeroFeaturedNews = {
  label: string;
  id: string;
};

export type HomeHeroChannel = {
  label: string;
  labelZh?: string;
  desc: string;
  descZh?: string;
  kind: "link" | "qr";
  href?: string;
  qrImage?: string;
};

export type PublicationItem = {
  id: string;
  title: string;
  authors: string;
  /** Individual author display names, in order — used to link group-member authors to profiles. */
  authorList: string[];
  /** Display names flagged as corresponding authors (BibTeX `corresponding` field). */
  correspondingAuthors: string[];
  venue: string;
  honor?: string;
  selected?: boolean;
  href?: string;
  /** Internal link to a related blog post (e.g. /blog/{slug}) when the BibTeX entry has a `blog` field. */
  blogHref?: string;
  /** Topic tags from the BibTeX `keywords` field, used for filtering. */
  topics: string[];
  /** Clean re-serialized BibTeX entry for the "Copy BibTeX" button. */
  bibtex: string;
  links: LinkItem[];
};

export type TeamMember = {
  id: string;
  name: string;
  nameZh?: string;
  photo: string | null;
  heroBackground?: string | null;
  degree?: string;
  degreeZh?: string;
  bio: string;
  bioZh?: string;
  startDate?: string;
  endDate?: string;
  placement?: string;
  placementZh?: string;
  order?: number;
  profile?: string;
  /** Keep this profile out of search engines (per-page noindex + excluded from sitemap). */
  noindex?: boolean;
  tags?: string[];
  email?: string;
  links: MemberLink[];
};

export type TeamContent = {
  pi: TeamMember;
  postdocs: TeamMember[];
  phds: TeamMember[];
  masters: TeamMember[];
  undergrads: TeamMember[];
  interns: TeamMember[];
  alumni: TeamMember[];
  openings: string | null;
  openingsZh?: string | null;
  openingsForm: LinkItem | null;
  sponsors: string | null;
};

export type HomeHighlight = {
  id: string;
  label: string;
  labelZh?: string;
  content: string;
  contentZh?: string;
  image?: string;
  imageAlt?: string;
  links: LinkItem[];
};

export type HomeHero = {
  title: string;
  titleZh?: string;
  subtitle: string;
  subtitleZh?: string;
  kicker?: string;
  kickerZh?: string;
  backgroundImage?: string;
  brandMark?: string;
  featuredNews?: HomeHeroFeaturedNews;
  actions: LinkItem[];
  channels: HomeHeroChannel[];
};

export type HomeModuleBase = {
  id: string;
  enabled: boolean;
  /** Optional Chinese section title, shown in 中文 mode. */
  titleZh?: string;
};

export type HomeHighlightsModule = HomeModuleBase & {
    type: "highlights";
    title: string;
    items: HomeHighlight[];
  };

export type HomeNewsModule = HomeModuleBase & {
    type: "news";
    title: string;
    source: "featured" | "all";
    limit?: number;
    loadMore: {
      enabled: boolean;
      label: string;
      labelZh?: string;
    };
  };

export type HomeProseModule = HomeModuleBase & {
    type: "prose";
    title: string;
    body?: string[];
    bodyZh?: string[];
    markdown?: string;
    markdownZh?: string;
  };

export type HomeProject = {
  id: string;
  name: string;
  order?: number;
  desc?: string;
  descZh?: string;
  period?: string;
  periodZh?: string;
  image?: string;
  imageAlt?: string;
  /** How the image fills its card frame. Default "cover" (crop to fill); use
   *  "contain" for wide/tall art that must be shown in full (letterboxed). */
  imageFit?: "cover" | "contain";
  tags?: string[];
  tagsZh?: string[];
  links: LinkItem[];
};

export type PartnerKind = "company" | "lab" | "person";

export type HomePartner = {
  id: string;
  name: string;
  nameZh?: string;
  kind: PartnerKind;
  logo?: string;
  photo?: string;
  affiliation?: string;
  desc?: string;
  href?: string;
};

export type HomeLinksModule = HomeModuleBase & {
    type: "links";
    title: string;
    links: LinkItem[];
  };

export type HomeProjectsModule = HomeModuleBase & {
    type: "projects";
    title: string;
    items: HomeProject[];
  };

export type HomePartnersModule = HomeModuleBase & {
    type: "partners";
    title: string;
    items: HomePartner[];
  };

export type HomeModule =
  | HomeHighlightsModule
  | HomeNewsModule
  | HomeProseModule
  | HomeLinksModule
  | HomeProjectsModule
  | HomePartnersModule;

export type HomeContent = {
  hero: HomeHero;
  modules: HomeModule[];
};

export type PageHero = {
  title: string;
  titleZh?: string;
  kicker?: string;
};

export type SitePages = {
  team: PageHero;
  news: PageHero;
  publications: PageHero;
  projects: PageHero;
  blog: PageHero;
  recruit: PageHero;
};

export type SiteFooter = {
  credit: string;
  creditZh?: string;
  affiliation?: string;
  affiliationZh?: string;
  address?: string;
  addressZh?: string;
  email?: string;
  copyrightYear?: string;
  externalLinks: LinkItem[];
};

export type SiteConfig = {
  name: string;
  tagline: string;
  taglineZh?: string;
  description: string;
  url: string;
  indexable: boolean;
  logo: string;
  logoMark?: string;
  schoolLogo?: string;
  schoolName: string;
  schoolHref: string;
  favicon: string;
  appleTouchIcon?: string;
  scholarUrl: string;
  dblpUrl: string;
  dblpPid: string;
  featuredNewsCount: number;
  newsPageVisibleCount: number;
  blogPageVisibleCount: number;
  nav: LinkItem[];
  footer: SiteFooter;
  pages: SitePages;
  team: {
    openings: string | null;
    openingsZh?: string | null;
    openingsForm?: LinkItem | null;
    sponsors: string | null;
  };
};

export type NewsFilter = {
  filter: "featured" | "all";
  limit?: number;
};

export type MemberProfile = {
  slug: string;
  body: string;
  segments: import("@/lib/content/resolve-profile-papers").ProfileBodySegment[];
  segmentsZh?: import("@/lib/content/resolve-profile-papers").ProfileBodySegment[];
  member: TeamMember;
  group: import("@/lib/content/team-assets").TeamContentGroup;
};

export type RecruitMentor = {
  id: string;
  name: string;
  photo: string | null;
  /** Profile href (`/{slug}`) when the member publishes a profile. */
  href: string | null;
  tags: string[];
};

export type RecruitProject = Omit<
  import("@/lib/content/schema").RecruitProjectInput,
  "mentors"
> & {
  mentors: RecruitMentor[];
};

export type RecruitPage = import("@/lib/content/schema").RecruitPageInput;
