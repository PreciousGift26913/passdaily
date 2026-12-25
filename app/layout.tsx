import type { Metadata } from "next";
import { SITE_URL } from "./seo";
import "./globals.css";
import AssignmentCelebration from "./components/assignment-celebration";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "PASS Daily | Plant a Spiritual Seed Daily",
  description: "Grow in God's Word, prayer, and everyday Christian living — one day at a time.",
  applicationName: "PASS Daily",
  icons: { icon: "/pass-daily-logo.webp" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<AssignmentCelebration/></body></html>;
}
