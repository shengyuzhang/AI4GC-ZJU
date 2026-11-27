"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LanguageToggle from "@/components/site/LanguageToggle";
import { pick, useLang } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils";
import type { LinkItem } from "@/types/lab";

type NavbarProps = {
  name: string;
  logo: string;
  logoMark?: string;
  schoolLogo?: string;
  schoolName: string;
  schoolHref: string;
  nav: LinkItem[];
};

export default function Navbar({
  name,
  logo,
  logoMark,
  schoolLogo,
  schoolName,
  schoolHref,
  nav,
}: NavbarProps) {
  const pathname = usePathname();
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const closeMenu = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (navRef.current && event.target instanceof Node && !navRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const mq = window.matchMedia("(min-width: 921px)");
    const onBreakpoint = () => {
      if (mq.matches) setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    mq.addEventListener("change", onBreakpoint);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      mq.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  return (
    <nav
      ref={navRef}
      className="site-nav"
      aria-label={pick(lang, "Main navigation", "主导航")}
    >
      <div className="site-container site-nav__inner">
        <div className="site-nav__brand">
          {schoolLogo ? (
            <a
              href={schoolHref}
              className="site-nav__school-logo"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={pick(lang, schoolName, "浙江大学")}
            >
              <Image
                src={schoolLogo}
                alt=""
                width={88}
                height={88}
                className="site-nav__school-logo-img"
                priority
              />
            </a>
          ) : null}
          {schoolLogo ? <span className="site-nav__brand-divider" aria-hidden="true" /> : null}
          <Link href="/" className="site-nav__logo" onClick={closeMenu}>
            <Image
              src={logo}
              alt={name}
              width={2472}
              height={480}
              className={cn("site-nav__logo-lockup", logoMark && "site-nav__logo-lockup--desktop")}
              priority
            />
            {logoMark ? (
              <Image
                src={logoMark}
                alt={name}
                width={815}
                height={520}
                className="site-nav__logo-mark"
                priority
              />
            ) : null}
          </Link>
        </div>

        <button
          type="button"
          className="site-nav__toggle"
          aria-expanded={open}
          aria-controls="site-nav-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden="true" size={22} strokeWidth={2} /> : <Menu aria-hidden="true" size={22} strokeWidth={2} />}
          <span className="site-nav__toggle-label">
            {open
              ? pick(lang, "Close menu", "关闭菜单")
              : pick(lang, "Open menu", "打开菜单")}
          </span>
        </button>

        <div
          id="site-nav-menu"
          className={cn("site-nav__panel", open && "site-nav__panel--open")}
        >
          <div className="site-nav__links">
            {nav.map((link) => {
              const isActive =
                !link.external &&
                (link.href === "/" ? pathname === "/" : pathname.startsWith(link.href));

              const label = pick(lang, link.label, link.labelZh);

              if (link.external) {
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="site-link site-link--quiet site-nav__menu-link"
                    onClick={closeMenu}
                  >
                    {label}
                  </a>
                );
              }

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={
                    isActive
                      ? "site-nav__link site-nav__link--active site-nav__menu-link"
                      : "site-nav__link site-nav__menu-link"
                  }
                  aria-current={isActive ? "page" : undefined}
                  onClick={closeMenu}
                >
                  {label}
                </Link>
              );
            })}
            <LanguageToggle className="site-nav__lang-toggle" onToggle={closeMenu} />
          </div>
        </div>
      </div>
    </nav>
  );
}
