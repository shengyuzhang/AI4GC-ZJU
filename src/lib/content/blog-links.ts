import type { BlogResourceKind, BlogResourceLink } from "@/types/lab";

/** Default button labels per resource kind (overridable via the post's `label`). */
export const BLOG_RESOURCE_LABELS: Record<BlogResourceKind, string> = {
  paper: "Paper",
  code: "Code",
  xiaohongshu: "RedNote",
  wechat: "WeChat",
  website: "Website",
};

export const BLOG_RESOURCE_LABELS_ZH: Record<BlogResourceKind, string> = {
  paper: "论文",
  code: "代码",
  xiaohongshu: "小红书",
  wechat: "微信公众号",
  website: "项目主页",
};

type RawBlogLink = {
  kind: BlogResourceKind;
  href: string;
  label?: string;
  labelZh?: string;
};

/** Trims hrefs and fills in default labels so the UI always has a label. */
export function resolveBlogResourceLinks(links: RawBlogLink[] | undefined): BlogResourceLink[] {
  if (!links) {
    return [];
  }

  return links
    .map((link) => {
      const explicitLabel = link.label?.trim();
      const label = explicitLabel || BLOG_RESOURCE_LABELS[link.kind];
      const labelZh = link.labelZh?.trim() || (explicitLabel ? undefined : BLOG_RESOURCE_LABELS_ZH[link.kind]);
      return {
        kind: link.kind,
        href: link.href.trim(),
        label,
        ...(labelZh ? { labelZh } : {}),
      };
    })
    .filter((link) => link.href.length > 0);
}
