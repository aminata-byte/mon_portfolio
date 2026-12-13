import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { defaultOpenGraph, SITE_DESCRIPTION, SITE_NAME, siteConfig } from "@/lib/site";
import "./globals.css";

// Typographies de travail (docs/design/01-direction-artistique.md).
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: siteConfig.url,
  title: { default: `${SITE_NAME} — Développeuse web junior`, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: {
    ...defaultOpenGraph,
    title: `${SITE_NAME} — Développeuse web junior`,
    description: SITE_DESCRIPTION,
  },
  // Pas d'URL canonique ici : chaque page déclare la sienne (une valeur héritée serait fausse).
  twitter: { card: "summary_large_image" },
  // Indexation fermée tant que SITE_INDEXABLE n'est pas « true » (contenus à valider avant lancement).
  robots: siteConfig.indexable ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
