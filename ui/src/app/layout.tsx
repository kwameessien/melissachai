import type {Metadata} from "next";
import {Arimo, Cormorant_Garamond} from "next/font/google";
import {draftMode} from "next/headers";
import {VisualEditing} from "next-sanity/visual-editing";
import {SanityLive} from "@/sanity/live";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {getAbout, getProjects} from "@/content/data";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
});

const arimo = Arimo({
  variable: "--font-arimo",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {default: "Melissa Chai — Creative Producer", template: "%s — Melissa Chai"},
  description:
    "Melissa Chai is a creative producer working across creative direction, production, art direction, styling and experiential events.",
};

export default async function RootLayout({children}: LayoutProps<"/">) {
  const [{isEnabled: isDraftMode}, projects, about] = await Promise.all([
    draftMode(),
    getProjects(),
    getAbout(),
  ]);

  return (
    <html lang="en" className={`${cormorant.variable} ${arimo.variable}`}>
      <body className="flex min-h-svh flex-col">
        <SiteHeader projects={projects} about={about} />
        <main className="flex-1">{children}</main>
        <SiteFooter about={about} />
        <SanityLive includeDrafts={isDraftMode} />
        {isDraftMode && <VisualEditing />}
      </body>
    </html>
  );
}
