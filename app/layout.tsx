import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import localFont from "next/font/local";
import { site } from "@/data/site";
import "./globals.css";

// Anton (latin subset, OFL) with trimmed line metrics. Its native box is 1.18em above + 0.33em below the
// baseline, so a text selection painted ~1.5em tall over the tight display leading and covered the next line.
// Both sides are trimmed by the same 0.275em: the selection box becomes 0.96em (just under the 1.02 leading)
// while ascent − descent stays 0.85em, so glyphs sit exactly where they did at any explicit line-height.
const anton = localFont({
  src: "./fonts/Anton-Regular-latin.woff2",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
  declarations: [
    { prop: "ascent-override", value: "90.5%" },
    { prop: "descent-override", value: "5.5%" },
  ],
});
const cormorant = Cormorant_Garamond({
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const title = `${site.name} — Software Developer & UI/UX Designer`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: `${site.name} Portfolio`,
  authors: [{ name: site.name }],
  creator: site.name,
  keywords: [
    "Sayan Mahata",
    "software developer",
    "UI/UX designer",
    "creative technologist",
    "full-stack developer",
    "React",
    "Next.js",
    "portfolio",
    "internship",
    "West Bengal",
    "India",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title,
    description: site.description,
    url: "/",
    siteName: `${site.name} Portfolio`,
    locale: "en_IN",
    firstName: site.firstName,
    lastName: site.lastName,
  },
  twitter: { card: "summary_large_image", title, description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#100e0d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anton.variable} ${cormorant.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        {/* Lets CSS hide the hero only when JS (and therefore the intro animation) will run.
            data-intro turns on the scroll-driven landing intro (wide screens, motion allowed). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;d.classList.add('js');try{if(matchMedia('(min-width: 1280px) and (prefers-reduced-motion: no-preference)').matches)d.dataset.intro='1'}catch(e){}})()",
          }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-cream focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-ink"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
