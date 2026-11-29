import { existsSync, readFileSync } from "fs";
import { parse as parseBib, type BibEntry } from "@retorquere/bibtex-parser";
import { publicationItemSchema } from "@/lib/content/schema";
import { isPreprintVenue, normalizeHonorLabel, normalizeVenueLabel } from "@/lib/publications-utils";
import type { LinkItem, PublicationItem } from "@/types/lab";

type BibAuthor =
  | string
  | {
      lastName?: string;
      firstName?: string;
      von?: string;
      jr?: string;
    };

function normalizeDisplayAuthor(name: string): string {
  const trimmed = name.trim();
  return /^others$/i.test(trimmed) ? "et al." : trimmed;
}

function normalizeBibAuthorToken(name: string): string {
  const trimmed = name.trim();
  return /^et\s+al\.?$/i.test(trimmed) ? "others" : trimmed;
}

function formatAuthor(author: BibAuthor): string {
  if (typeof author === "string") {
    return normalizeDisplayAuthor(author);
  }

  const parts = [author.von, author.firstName, author.lastName, author.jr].filter(Boolean);
  return normalizeDisplayAuthor(parts.join(" ").trim());
}

function toAuthorList(authors: BibAuthor[] | string | undefined): string[] {
  if (!authors) return [];
  if (typeof authors === "string") {
    return authors
      .split(/\s+and\s+/i)
      .map(normalizeDisplayAuthor)
      .filter(Boolean);
  }
  return authors.map(formatAuthor).filter(Boolean);
}

function formatAuthors(authors: BibAuthor[] | string | undefined): string {
  return toAuthorList(authors).join(", ");
}

// BibTeX `corresponding` field: author display names separated by " and " or ";".
function toCorrespondingList(fields: Record<string, unknown>): string[] {
  const raw = fieldToString(
    fields.corresponding ?? fields.correspondingauthor ?? fields.correspondingauthors,
  );
  if (!raw) return [];
  return raw
    .split(/\s+and\s+|;/i)
    .map((name) => name.trim())
    .filter(Boolean);
}

function fieldToString(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(fieldToString).join(" ");
  return "";
}

function extractYear(fields: Record<string, unknown>): string {
  const year = fieldToString(fields.year);
  if (year) return year;

  for (const key of ["booktitle", "journal", "venue"]) {
    const match = fieldToString(fields[key]).match(/\b(19|20)\d{2}\b/);
    if (match) return match[0];
  }

  return "";
}

function extractVenue(fields: Record<string, unknown>): string {
  const raw =
    fieldToString(fields.booktitle) ||
    fieldToString(fields.journal) ||
    fieldToString(fields.venue) ||
    fieldToString(fields.howpublished);

  return normalizeVenueLabel(raw);
}

function normalizeDoi(doi: string): string {
  const trimmed = doi.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://doi.org/${trimmed.replace(/^doi:/i, "")}`;
}

function firstNonEmptyField(fields: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = fieldToString(fields[key]).trim();
    if (value) {
      return value;
    }
  }
  return "";
}

function isArxivUrl(value: string): boolean {
  return /^https?:\/\/arxiv\.org\//i.test(value.trim());
}

function isArxivDoi(value: string): boolean {
  const normalized = value.trim().replace(/^doi:/i, "");
  return /^10\.48550\/arxiv\./i.test(normalized) || /arxiv\.org/i.test(normalized);
}

function resolvePaperHref(fields: Record<string, unknown>, venue: string): string {
  const url = fieldToString(fields.url).trim();
  const doi = fieldToString(fields.doi).trim();
  const eprint = fieldToString(fields.eprint).trim();

  if (doi && !isArxivDoi(doi) && (!url || (isArxivUrl(url) && !isPreprintVenue(venue)))) {
    return normalizeDoi(doi);
  }

  if (url) {
    return url;
  }

  if (doi) {
    return normalizeDoi(doi);
  }

  if (eprint) {
    return `https://arxiv.org/abs/${eprint.replace(/^arxiv:/i, "")}`;
  }

  return "";
}

function extractPublicationLinks(fields: Record<string, unknown>, venue: string): LinkItem[] {
  const links: LinkItem[] = [];

  const paperHref = resolvePaperHref(fields, venue);
  if (paperHref) {
    links.push({ label: "Paper", labelZh: "论文", href: paperHref, external: true });
  }

  const github = firstNonEmptyField(fields, ["github", "code", "codeurl", "repository"]);
  if (github) {
    links.push({ label: "Project", labelZh: "代码", href: github, external: true });
  }

  const huggingFace = firstNonEmptyField(fields, ["huggingface", "hf"]);
  if (huggingFace) {
    links.push({ label: "Hugging Face", labelZh: "Hugging Face", href: huggingFace, external: true });
  }

  const zhihu = firstNonEmptyField(fields, ["zhihu", "zhihuurl"]);
  if (zhihu) {
    links.push({ label: "Zhihu", labelZh: "知乎", href: zhihu, external: true });
  }

  const wechat = firstNonEmptyField(fields, ["wechat", "weixin", "wechaturl"]);
  if (wechat) {
    links.push({ label: "WeChat", labelZh: "微信公众号", href: wechat, external: true });
  }

  const blogHref = extractBlogHref(fields);
  if (blogHref) {
    links.push({
      label: "Blog",
      labelZh: "博客",
      href: blogHref,
      external: /^https?:\/\//i.test(blogHref),
    });
  }

  return links;
}

/**
 * Reads a related-blog reference from a BibTeX entry (`blog`/`blogurl`/`blogslug`).
 * A bare value or `blog/...` becomes an internal `/blog/{slug}` link; full URLs pass through.
 */
export function extractBlogHref(fields: Record<string, unknown>): string | undefined {
  const raw = firstNonEmptyField(fields, ["blog", "blogurl", "blogslug"]).trim();
  if (!raw) {
    return undefined;
  }
  if (/^https?:\/\//i.test(raw) || raw.startsWith("/")) {
    return raw;
  }
  return `/blog/${raw.replace(/^blog\//i, "")}`;
}

function extractTopics(fields: Record<string, unknown>): string[] {
  const raw = fields.keywords ?? fields.keyword ?? fields.topics;
  if (!raw) {
    return [];
  }

  // The parser may return keywords as a string or an array; handle both, then
  // split each piece on , / ; so "Agents, RAG" and ["Agents","RAG"] both work.
  const rawParts = Array.isArray(raw)
    ? raw.map((value) => fieldToString(value))
    : [fieldToString(raw)];

  const seen = new Set<string>();
  const topics: string[] = [];
  for (const part of rawParts) {
    for (const piece of part.split(/[;,]/)) {
      const value = piece.trim();
      const key = value.toLowerCase();
      if (value && !seen.has(key)) {
        seen.add(key);
        topics.push(value);
      }
    }
  }
  return topics;
}

const INTERNAL_BIB_FIELDS = new Set([
  "selected",
  "featured",
  "blog",
  "blogurl",
  "blogslug",
  "keywords",
  "keyword",
  "topics",
  "presentation",
  "honor",
  "award",
  "corresponding",
  "correspondingauthor",
  "correspondingauthors",
  "github",
  "code",
  "codeurl",
  "repository",
  "huggingface",
  "hf",
  "zhihu",
  "zhihuurl",
  "wechat",
  "weixin",
  "wechaturl",
]);

function protectBibTitleCase(title: string): string {
  return title
    .split(/\s+/)
    .map((token) => {
      if (!token || (token.startsWith("{") && token.endsWith("}"))) {
        return token;
      }
      const match = token.match(/^([^\w]*)(.*?)([^\w]*)$/);
      if (!match) return token;
      const [, lead, core, trail] = match;
      if (/[A-Z]{2}|[a-z][A-Z]|^[A-Z]\d|\d[A-Z]/.test(core)) {
        return `${lead}{${core}}${trail}`;
      }
      return token;
    })
    .join(" ");
}

/** Re-serializes a parsed entry into a clean, copy-ready BibTeX string. */
function toBibtex(entry: BibEntry): string {
  const fields = entry.fields as Record<string, unknown>;
  const type = (entry.type || "article").toLowerCase();
  const lines = [`@${type}{${entry.key},`];

  for (const [field, value] of Object.entries(fields)) {
    if (INTERNAL_BIB_FIELDS.has(field.toLowerCase())) {
      continue;
    }

    let serialized: string;
    if (field === "author" || field === "editor") {
      serialized = toAuthorList(value as BibAuthor[] | string | undefined)
        .map(normalizeBibAuthorToken)
        .join(" and ");
    } else if (field === "title") {
      serialized = protectBibTitleCase(fieldToString(value).trim());
    } else {
      serialized = fieldToString(value).trim();
    }

    if (serialized) {
      lines.push(`  ${field} = {${serialized}},`);
    }
  }

  lines.push("}");
  return lines.join("\n");
}

export function publicationFromBibEntry(entry: BibEntry): PublicationItem {
  const fields = entry.fields as Record<string, unknown>;
  const title = fieldToString(fields.title);
  const rawVenue = extractVenue(fields);
  const year = extractYear(fields);
  const rawHonor = firstNonEmptyField(fields, ["honor", "award", "presentation"]);
  const isFindings = /^findings$/i.test(rawHonor);
  const honor = rawHonor ? normalizeHonorLabel(rawHonor) || undefined : undefined;
  const venueLabel =
    isFindings && rawVenue && !/^findings\b/i.test(rawVenue)
      ? `Findings of ${rawVenue}`
      : rawVenue;
  const venue = year && !venueLabel.includes(year) ? `${venueLabel} ${year}`.trim() : venueLabel;
  const links = extractPublicationLinks(fields, venue);
  const paperHref = links.find((link) => link.label === "Paper")?.href;
  const selected = /^(true|yes|1)$/i.test(firstNonEmptyField(fields, ["selected", "featured"]));

  return publicationItemSchema.parse({
    id: entry.key,
    title,
    authors: formatAuthors(fields.author as BibAuthor[] | string | undefined),
    authorList: toAuthorList(fields.author as BibAuthor[] | string | undefined),
    correspondingAuthors: toCorrespondingList(fields),
    venue,
    href: paperHref,
    blogHref: extractBlogHref(fields),
    topics: extractTopics(fields),
    bibtex: toBibtex(entry),
    honor,
    selected: selected || undefined,
    links,
  });
}

export function loadPublicationsFromBibFile(bibPath: string): PublicationItem[] {
  if (!existsSync(bibPath)) {
    throw new Error(`Missing BibTeX file: ${bibPath}`);
  }

  const raw = readFileSync(bibPath, "utf-8");
  // sentenceCase:false keeps titles verbatim from source, so acronyms like
  // "LLMs", "GUI", "AccKV" aren't folded to lowercase on display.
  const parsed = parseBib(raw, { sentenceCase: false });

  return parsed.entries.map(publicationFromBibEntry);
}

export function loadPublicationsFromBibKeys(bibPath: string, keys: string[]): PublicationItem[] {
  const all = loadPublicationsFromBibFile(bibPath);
  const byId = new Map(all.map((item) => [item.id, item]));

  return keys.map((key) => {
    const item = byId.get(key);
    if (!item) {
      throw new Error(`Missing BibTeX entry "${key}" in ${bibPath}`);
    }
    return item;
  });
}

export function extractYearFromPublicationId(id: string): number {
  const match = id.match(/\b(19|20)\d{2}\b/);
  return match ? Number.parseInt(match[0], 10) : 0;
}

function venueTierRank(venue: string): number {
  const lower = venue.toLowerCase();
  if (isPreprintVenue(venue)) return 5;
  if (
    /\b(tpami|pattern anal|tkde|knowl\.? data eng|tois|trans\.? inf\.? syst|acm comput\.? surv|engineering|icml|neurips|iclr)\b/.test(
      lower,
    )
  ) {
    return 0;
  }
  if (/^findings\b/.test(lower)) return 2;
  if (/\b(cvpr|iccv|eccv|acl|emnlp|kdd|www|sigir|aaai|ijcai|acm mm)\b/.test(lower)) {
    return 1;
  }
  if (/\b(eacl|wsdm|cikm|icassp|fitee|nexus|jcst|jcrd)\b/.test(lower)) {
    return 2;
  }
  return 3;
}

function piLeadScore(item: PublicationItem): number {
  const firstAuthor = item.authorList[0]?.toLowerCase() ?? "";
  if (firstAuthor === "shengyu zhang") return 0;
  if (item.correspondingAuthors.some((name) => name.toLowerCase() === "shengyu zhang")) return 1;
  return 2;
}

export function sortPublicationsByYear(items: PublicationItem[]): PublicationItem[] {
  return [...items].sort((a, b) => {
    const yearA = extractYearFromPublicationId(a.venue) || extractYearFromPublicationId(a.id);
    const yearB = extractYearFromPublicationId(b.venue) || extractYearFromPublicationId(b.id);
    if (yearA !== yearB) return yearB - yearA;

    const selA = a.selected ? 0 : 1;
    const selB = b.selected ? 0 : 1;
    if (selA !== selB) return selA - selB;

    const tierA = venueTierRank(a.venue);
    const tierB = venueTierRank(b.venue);
    if (tierA !== tierB) return tierA - tierB;

    const honorA = a.honor ? 0 : 1;
    const honorB = b.honor ? 0 : 1;
    if (honorA !== honorB) return honorA - honorB;

    return piLeadScore(a) - piLeadScore(b);
  });
}
