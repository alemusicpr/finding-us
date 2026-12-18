import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Victoria's Friends",
  description: "Victoria's Friends, a Christmas memory game.",
  applicationName: "Victoria's Friends",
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
