import type { Metadata } from "next";

export const SITE_URL = "https://www.passdaily.org";
export const BRAND = "PASS Daily";
export function publicMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, SITE_URL).toString();
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: BRAND, url, title, description, images: [{url: "/opengraph-image", width: 1200, height: 630, alt: "PASS Daily — Plant a Spiritual Seed Daily"}] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}
export function privateMetadata(title: string): Metadata {
  return { title, robots: { index: false, follow: false } };
}
