import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RootLayout } from "@/components/layouts/root-layout";
import { APP_DESCRIPTION, APP_NAME } from "@/constants";
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, RTL_LANGUAGES } from "@/i18n/config";
import { IBM_Plex_Mono, IBM_Plex_Sans_Arabic, Instrument_Sans, Newsreader } from "next/font/google";

/*
 * Four faces, each with one job (wired into Tailwind in globals.css):
 *  - Newsreader: page and section titles. A text serif with an optical-size
 *    axis, so it reads like a typeset exam paper rather than a tech landing page.
 *  - Instrument Sans: all interface and body copy.
 *  - IBM Plex Sans Arabic: every Arabic glyph, in headings and body alike.
 *  - IBM Plex Mono: timers, scores and question numbers.
 * Only the two Latin text faces preload; the others load when first used.
 */
const display = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--ff-display",
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--ff-body",
  display: "swap",
});

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--ff-arabic",
  display: "swap",
  preload: false,
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--ff-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
};

/**
 * Next injects a default viewport tag, but we declare it explicitly so the
 * zoom behaviour is pinned: `width=device-width` with user scaling left ON
 * (capping `maximum-scale` would break pinch-zoom for low-vision users).
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f9fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0e111b" },
  ],
};

/**
 * Applies the persisted language to <html lang>/<html dir> before first paint.
 * LanguageProvider does the same on mount, but that runs after hydration, so an
 * Arabic reader would otherwise see one frame of left-to-right layout.
 */
const setInitialDirection = `
(function () {
  try {
    var raw = localStorage.getItem(${JSON.stringify(LANGUAGE_STORAGE_KEY)});
    var lang = raw ? (JSON.parse(raw).state || {}).language : null;
    if (typeof lang !== "string" || !/^[a-zA-Z-]{2,10}$/.test(lang)) lang = ${JSON.stringify(DEFAULT_LANGUAGE)};
    var rtl = ${JSON.stringify(RTL_LANGUAGES)};
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl.indexOf(lang) !== -1 ? "rtl" : "ltr";
  } catch (e) {}
})();
`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={DEFAULT_LANGUAGE}
      dir="ltr"
      className={`${display.variable} ${body.variable} ${arabic.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: setInitialDirection }} />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <RootLayout>{children}</RootLayout>
      </body>
    </html>
  );
}
