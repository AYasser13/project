import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";

import { cn } from "@zmall/ui";

import "~/app/styles.css";

export const metadata: Metadata = {
  title: "Z-Mall — Fit-Aware Scoring for Fashion Stores",
  description:
    "Reduce returns and boost shopper confidence with fit-aware scoring on every product page.",
};

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#FBF7F0" }],
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans text-foreground antialiased",
          inter.variable,
          playfair.variable,
        )}
      >
        {props.children}
      </body>
    </html>
  );
}
