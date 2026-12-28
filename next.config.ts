import type { NextConfig } from "next";

// These addresses are private keys: keep them out of search engines and
// never pass them on to other sites.
const privateHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Referrer-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  async headers() {
    return ["/t/:path*", "/my/:path*", "/for/:path*", "/tributes/:path*", "/api/:path*"].map((source) => ({
      source,
      headers: privateHeaders,
    }));
  },
  async redirects() {
    return [
      { source: "/signup", destination: "/login", permanent: false },
      // Pages from the September "message in a bottle" version.
      ...["/sea", "/write", "/dashboard", "/bottle/:id", "/thread/:id", "/guidelines"].map((source) => ({
        source,
        destination: "/",
        permanent: false,
      })),
    ];
  },
};

export default nextConfig;
