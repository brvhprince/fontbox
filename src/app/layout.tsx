import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";

import { Providers } from "@/components/providers";

import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap"
});

export const metadata: Metadata = {
  title: { default: "Fontbox", template: "%s · Fontbox" },
  description: "Your cozy home for every font you've ever downloaded."
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6efe5" },
    { media: "(prefers-color-scheme: dark)", color: "#191411" }
  ]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${figtree.variable} ${fraunces.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
