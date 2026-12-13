import type { Metadata, Viewport } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { LANGUAGES } from "@/lib/i18n";
import { getTranslations } from "@/lib/i18n-server";
import LanguageProvider from "@/components/LanguageProvider.jsx";
import Onboarding from "@/components/onboarding/Onboarding.jsx";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import  Header  from "../components/page.jsx"
import 'bootstrap/dist/css/bootstrap.min.css';


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getTranslations();

  return {
    // Turns relative URLs (canonical, og:url) into absolute ones
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: {
      // Child pages only set their own name; the site name is appended
      template: `%s | ${SITE_NAME}`,
      default: `${SITE_NAME} - ${t.meta.defaultTitle}`,
    },
    description: t.meta.description,
    keywords: t.meta.keywords,
    // No canonical here on purpose: it would be inherited by every page.
    openGraph: {
      type: "website",
      locale: LANGUAGES[lang].ogLocale,
      siteName: SITE_NAME,
      title: `${SITE_NAME} - ${t.meta.defaultTitle}`,
      description: t.meta.description,
    },
    twitter: {
      card: "summary_large_image",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

// Browser toolbar color on mobile
export const viewport: Viewport = {
  themeColor: "#1b1d22",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { lang } = await getTranslations();
  const store = await cookies();
  const username = store.get("token") ? store.get("name")?.value ?? null : null;

  return (
    <html
      lang={LANGUAGES[lang].htmlLang}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LanguageProvider lang={lang}>
          <Header />
          {children}
          <Onboarding username={username} />
        </LanguageProvider>
      </body>
    </html>
  );
}
