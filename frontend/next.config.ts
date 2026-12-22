import type { NextConfig } from "next";

const localUploadsBucket =
  process.env.NODE_ENV === "development" ? process.env.LOCAL_UPLOADS_BUCKET : undefined;

const nextConfig: NextConfig = {
  images: {
    // Next blocks loopback image fetches even when the host matches remotePatterns.
    dangerouslyAllowLocalIP: Boolean(localUploadsBucket),
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
        pathname: "/**",
      },
      ...(localUploadsBucket
        ? ["avatars", "badges"].map((kind) => ({
            protocol: "http" as const,
            hostname: `${localUploadsBucket}.localhost`,
            port: "4566",
            pathname: `/${kind}/**`,
          }))
        : []),
    ],
  },
};

export default nextConfig;
