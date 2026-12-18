import type { Metadata, Viewport } from "next";
import { Fredoka } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const site = "https://finding-us.vercel.app";
const ogImage = {
  url: `${site}/og/finding-us-og.jpg`,
  width: 1280,
  height: 720,
  alt: "The family in Santa hats with their dog and bearded dragon, and Victoria holding a gift. Finding Us, a special Christmas gift for you.",
};

export const metadata: Metadata = {
  title: "Finding Us",
  description: "A special Christmas gift for you 🎄",
  applicationName: "Finding Us",
  openGraph: {
    title: "Finding Us",
    description: "A special Christmas gift for you 🎄",
    url: `${site}/`,
    siteName: "Finding Us",
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Finding Us",
    description: "A special Christmas gift for you 🎄",
    images: [ogImage],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Finding Us",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  other: {
    "apple-mobile-web-app-capable": "yes",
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0F5132",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={fredoka.className}>{children}</body>
    </html>
  );
}
