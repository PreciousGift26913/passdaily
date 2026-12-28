import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Temporary redirect, including saved links to any individual discipleship lesson.
  async redirects() {
    if (process.env.NEXT_PUBLIC_DISCIPLESHIP_ENABLED === "true") return [];
    return [{ source: "/discipleship/:path*", destination: "/the-word", permanent: false }];
  },
  // The CDN can read only public, non-personal artwork and seasonal media.
  async rewrites() {
    return [
      { source: '/media-origin/daily-verse-images/:name([a-z0-9-]+).webp', destination: '/daily-verse-images/:name.webp' },
      { source: '/media-origin/seasonal/new-year-2027.mp4', destination: '/seasonal/new-year-2027.mp4' },
      { source: '/media-origin/seasonal/new-year-2027-poster.webp', destination: '/seasonal/new-year-2027-poster.webp' },
      { source: '/media-origin/passdaily-hero.webp', destination: '/passdaily-hero.webp' },
    ];
  },
};

export default nextConfig;
