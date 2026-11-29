import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // %s is replaced by the title of the page, e.g. "Mes projets | Abricot" (WCAG 2.4.2)
  title: { default: "Abricot", template: "%s | Abricot" },
  description: "SaaS de gestion de tâches (Next.js / typeScript)",
};

/**
 * Root layout: fonts, theme and French as the language of the document.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col mx-auto w-full">{children}</body>
    </html>
  );
}
