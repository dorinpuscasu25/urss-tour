import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Doar pentru imaginea Docker.
  output: process.env.STANDALONE ? "standalone" : undefined,
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  serverExternalPackages: ["pg", "sharp"],
  outputFileTracingRoot: import.meta.dirname,
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.ussrtours.com" }], destination: "https://ussrtours.com/:path*", permanent: true }];
  },
  async headers() {
    // Panoul de administrare nu poate fi încărcat în pagini străine; editorul își încarcă propria pagină.
    return [{ source: "/admin/:path*", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "Referrer-Policy", value: "same-origin" }, { key: "X-Robots-Tag", value: "noindex" }] }];
  },
};

export default nextConfig;
