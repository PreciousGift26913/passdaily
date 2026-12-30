import type { Metadata } from "next";
import { SITE_URL } from "./seo";
import "./globals.css";
import AssignmentCelebration from "./components/assignment-celebration";
import PwaBootstrap from "./components/pwa-bootstrap";
import ReadingWelcome from "./components/reading-welcome";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "PASS Daily | Plant a Spiritual Seed Daily",
  description: "Grow in God's Word, prayer, and everyday Christian living — one day at a time.",
  applicationName: "PASS Daily",
  manifest:"/manifest.webmanifest",
  appleWebApp:{capable:true,title:"PASS Daily",statusBarStyle:"default"},
  icons: { icon: "/pass-daily-logo.webp",apple:"/icons/icon-192.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<AssignmentCelebration/><ReadingWelcome/><PwaBootstrap/></body></html>;
}
