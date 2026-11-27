import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/site/SiteFooter";
import JsonLd from "@/components/site/JsonLd";
import { LanguageProvider } from "@/lib/i18n/language-context";
import { getSiteConfig } from "@/lib/content";
import { absoluteUrl, getSiteUrl } from "@/lib/site/site-url";

const sourceSerif = localFont({
  src: "./fonts/source-serif-4.woff2",
  weight: "200 900",
  variable: "--font-display",
  display: "swap",
});

const sourceSans = localFont({
  src: "./fonts/source-sans-3.woff2",
  weight: "200 900",
  variable: "--font-body",
  display: "swap",
});

const ibmPlexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const site = getSiteConfig();
  const siteUrl = getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: site.name,
      template: `%s | ${site.name}`,
    },
    description: site.description,
    icons: {
      icon: [
        { url: site.favicon, type: site.favicon.endsWith(".svg") ? "image/svg+xml" : "image/png" },
        { url: "/content-assets/site/favicon.png", sizes: "64x64", type: "image/png" },
      ],
      apple: site.appleTouchIcon ?? "/content-assets/site/apple-touch-icon.png",
    },
    appleWebApp: {
      capable: true,
      title: site.name,
      statusBarStyle: "default",
    },
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: site.name,
      description: site.description,
      url: siteUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: site.name,
      description: site.description,
    },
    robots: site.indexable
      ? { index: true, follow: true }
      : {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        },
  };
}

export const viewport: Viewport = {
  themeColor: "#043C78",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = getSiteConfig();
  const headerList = await headers();
  const isAdminRoute = headerList.get("x-admin-route") === "1";

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "ResearchOrganization",
    name: site.name,
    alternateName: [
      "Artificial Intelligence for Generative Computing Lab",
      "生成计算实验室",
    ],
    url: getSiteUrl(),
    logo: absoluteUrl(site.logo),
    description: site.description,
    ...(site.footer.email ? { email: site.footer.email } : {}),
    ...(site.footer.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: "Room 207, Zetong Building, Yuquan Campus, Zhejiang University",
            addressLocality: "Hangzhou",
            addressRegion: "Zhejiang",
            addressCountry: "CN",
          },
        }
      : {}),
    parentOrganization: {
      "@type": "EducationalOrganization",
      name: site.footer.affiliation ?? site.schoolName,
      parentOrganization: {
        "@type": "CollegeOrUniversity",
        name: site.schoolName,
        url: site.schoolHref,
      },
    },
  };

  return (
    <html
      lang="en"
      className={`${sourceSerif.variable} ${sourceSans.variable} ${ibmPlexMono.variable}`}
    >
      <body
        className={
          isAdminRoute
            ? "admin-body font-body antialiased"
            : "surface-shell flex min-h-dvh flex-col font-body antialiased"
        }
      >
        {!isAdminRoute ? <JsonLd data={organizationJsonLd} /> : null}
        <LanguageProvider>
          {!isAdminRoute ? (
            <a href="#main-content" className="skip-link">
              Skip to main content
            </a>
          ) : null}
          {!isAdminRoute ? (
            <Navbar
              name={site.name}
              logo={site.logo}
              logoMark={site.logoMark}
              schoolLogo={site.schoolLogo}
              schoolName={site.schoolName}
              schoolHref={site.schoolHref}
              nav={site.nav}
            />
          ) : null}
          <div id="main-content" tabIndex={-1} className="main-region">
            {children}
          </div>
          {!isAdminRoute ? (
            <SiteFooter
              name={site.name}
              logo={site.logo}
              tagline={site.tagline}
              taglineZh={site.taglineZh}
              nav={site.nav}
              footer={site.footer}
            />
          ) : null}
        </LanguageProvider>
        {/* Vercel Web Analytics — cookieless page-view tracking on public pages.
            Script + beacon are same-origin (/_vercel/insights/*), so the CSP
            (script-src 'self', connect-src 'self') already allows it. */}
        {!isAdminRoute ? <Analytics /> : null}
      </body>
    </html>
  );
}
