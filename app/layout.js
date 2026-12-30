import localFont from "next/font/local";
import "./globals.css";
import "@sarchauhan/code-markdown/styles.css";
import { Navbar } from "./components";
import { siteDescription, siteName, siteTitle, siteUrl } from "./lib/site";

const schibstedGrotesk = localFont({
  variable: "--font-sans",
  display: "swap",
  src: "../node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2",
  weight: "400 900",
});

const ibmPlexMono = localFont({
  variable: "--font-ibm-mono",
  display: "swap",
  src: [
    { path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-100-normal.woff2", weight: "100", style: "normal" },
    { path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
  ],
});

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  keywords: [
    "Sarthak Chauhan",
    "software engineer",
    "web interfaces",
    "agents",
    "microservices",
    "Tesla",
    "Bay Area",
    "SJSU",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName,
    title: siteTitle.default,
    description: siteDescription,
    images: [
      {
        url: "/D.png",
        width: 512,
        height: 512,
        alt: "Sarthak Chauhan",
      },
    ],
  },
  twitter: {
    card: "summary",
    site: "@sarchauhann",
    creator: "@sarchauhann",
    title: siteTitle.default,
    description: siteDescription,
    images: ["/D.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: {
    date: false,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdfdfb" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0b" },
  ],
};

// Runs before first paint, so a saved or system dark theme never flashes light
const themeScript = `try{var t=localStorage.getItem("theme")}catch(e){}
document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteName,
  url: siteUrl,
  image: `${siteUrl}/D.png`,
  jobTitle: "Software Engineer",
  email: "mailto:sarthakchauhann@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressRegion: "CA",
    addressLocality: "Bay Area",
    addressCountry: "US",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "San Jose State University",
  },
  sameAs: [
    "https://github.com/Sarthakischauhan",
    "https://www.linkedin.com/in/sarthakchauhan01/",
    "https://x.com/sarchauhann",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${ibmPlexMono.variable} ${schibstedGrotesk.variable} antialiased`}>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
