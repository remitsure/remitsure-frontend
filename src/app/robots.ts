import type { MetadataRoute } from "next";
import { config } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    // The dashboard depends on the connected wallet, so there is nothing useful to index there.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard"] }],
    sitemap: `${config.siteUrl}/sitemap.xml`,
  };
}
