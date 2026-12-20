import type { MetadataRoute } from "next";

// Rendered per request so PUBLIC_URL comes from the runtime environment, not the build.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/login/"],
    },
    sitemap: `${process.env.PUBLIC_URL}/sitemap.xml`,
  };
}
