import type { Metadata } from "next";

const site = "https://finding-us.vercel.app";
const ogImage = {
  url: `${site}/og/victorias-friends-og.jpg`,
  width: 1280,
  height: 720,
  alt: "Victoria in a Santa hat holding a Christmas gift. A special Christmas gift for you from Victoria.",
};

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Victoria's Friends",
  description: "Victoria's Friends, a Christmas memory game.",
  applicationName: "Victoria's Friends",
  openGraph: {
    title: "Victoria's Friends",
    description: "A special Christmas gift for you from Victoria 🎄",
    url: `${site}/victorias-friends`,
    siteName: "Victoria's Friends",
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Victoria's Friends",
    description: "A special Christmas gift for you from Victoria 🎄",
    images: [ogImage],
  },
  manifest: "/victorias-friends/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Victoria's Friends",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/favicon-32.png?v=13", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png?v=13", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png?v=13", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png?v=13", sizes: "180x180", type: "image/png" }],
  },
};

export default function VictoriasFriendsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
