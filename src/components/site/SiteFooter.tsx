"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { pick, useLang } from "@/lib/i18n/language-context";
import type { SiteConfig } from "@/types/lab";

type SiteFooterProps = Pick<
  SiteConfig,
  "name" | "logo" | "tagline" | "taglineZh" | "nav" | "footer"
>;

export default function SiteFooter({
  name,
  logo,
  tagline,
  taglineZh,
  nav,
  footer,
}: SiteFooterProps) {
  const { lang } = useLang();
  const activeTagline = pick(lang, tagline, taglineZh);
  const affiliation = pick(lang, footer.affiliation, footer.affiliationZh);
  const address = pick(lang, footer.address, footer.addressZh);
  const credit = pick(lang, footer.credit, footer.creditZh);
  const year = footer.copyrightYear?.trim();

  return (
    <footer className="site-footer">
      <div className="site-container site-footer__inner">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Link href="/" className="site-footer__logo-link" aria-label={name}>
              <Image
                src={logo}
                alt={name}
                width={2472}
                height={480}
                className="site-footer__logo"
              />
            </Link>
            {affiliation ? (
              <p className="site-footer__affiliation">{affiliation}</p>
            ) : activeTagline ? (
              <p className="site-footer__tagline">{activeTagline}</p>
            ) : null}
            {(address || footer.email) ? (
              <div className="site-footer__contact">
                {address ? (
                  <p className="site-footer__contact-item">
                    <MapPin aria-hidden="true" size={14} strokeWidth={1.9} />
                    <span>{address}</span>
                  </p>
                ) : null}
                {footer.email ? (
                  <p className="site-footer__contact-item">
                    <Mail aria-hidden="true" size={14} strokeWidth={1.9} />
                    <a href={`mailto:${footer.email}`} className="site-footer__contact-link">
                      {footer.email}
                    </a>
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <nav
            className="site-footer__nav"
            aria-label={pick(lang, "Footer navigation", "页脚导航")}
          >
            <ul className="site-footer__nav-list">
              {nav.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="site-footer__nav-link">
                    {pick(lang, link.label, link.labelZh)}
                  </Link>
                </li>
              ))}
            </ul>

            {footer.externalLinks.length > 0 ? (
              <ul className="site-footer__nav-list site-footer__nav-list--external">
                {footer.externalLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="site-footer__nav-link site-footer__nav-link--muted"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {pick(lang, link.label, link.labelZh)}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </nav>
        </div>

        <div className="site-footer__meta">
          <p className="site-footer__credit">
            © {year ? `${year} ` : ""}{name} · {pick(lang, "School of Software Technology, Zhejiang University", "浙江大学软件学院")}
            {credit ? ` · ${credit}` : ""}
          </p>
        </div>
      </div>
    </footer>
  );
}
