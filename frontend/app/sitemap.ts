import { MetadataRoute } from "next";

// Rendered per request so PUBLIC_URL comes from the runtime environment, not the build.
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: process.env.PUBLIC_URL,
      lastModified: new Date(),
    },
  ];
}
