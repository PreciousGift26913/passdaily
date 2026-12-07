import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PASS Daily | Plant a Spiritual Seed Daily",
  description: "Grow in God's Word, prayer, and everyday Christian living — one day at a time.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
