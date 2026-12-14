import type { NextConfig } from "next";

/** The API host, without /api/v1. Uploaded files are served from its root. */
const apiOrigin = (process.env.NEXT_PUBLIC_API_URL ?? "https://api.areisco.com/api/v1")
  .replace(/\/api\/v1\/?$/, "")
  .replace(/\/$/, "");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["10.10.26.208"],
  /**
   * The API answers every file with Cross-Origin-Resource-Policy: same-origin,
   * so its uploads can't be shown from this site directly. Fetching them
   * through this origin under /media keeps the API's policy as it is.
   */
  async rewrites() {
    return [{ source: "/media/:path*", destination: `${apiOrigin}/:path*` }];
  },
};

export default nextConfig;
