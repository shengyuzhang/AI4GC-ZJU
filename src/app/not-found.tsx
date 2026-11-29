"use client";

import Link from "next/link";
import ContentSection from "@/components/layout/ContentSection";
import { pick, useLang } from "@/lib/i18n/language-context";

export default function NotFound() {
  const { lang } = useLang();

  return (
    <main>
      <ContentSection className="section-page-body">
        <div className="not-found-panel">
          <p className="not-found-panel__code">404</p>
          <h1 className="site-page-title">
            {pick(lang, "Page not found", "页面不存在")}
          </h1>
          <p className="site-lead">
            {pick(
              lang,
              "The page you requested could not be found or has moved. You can return to the AI4GC Lab homepage or browse our publications.",
              "你访问的页面不存在或已移动。你可以返回生成计算实验室首页，或浏览全部论文列表。",
            )}
          </p>
          <div className="hero-actions">
            <Link href="/" className="hero-button hero-button--primary">
              {pick(lang, "Back to Homepage", "返回首页")}
            </Link>
            <Link href="/publications" className="hero-button hero-button--secondary">
              {pick(lang, "Browse Publications", "查看论文")}
            </Link>
          </div>
        </div>
      </ContentSection>
    </main>
  );
}
