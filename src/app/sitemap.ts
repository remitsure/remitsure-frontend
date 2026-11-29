import type { MetadataRoute } from "next";
import { config } from "@/lib/config";

// Public pages only. Receipts are shared by link and are not listed.
const routes = ["", "/send", "/payees", "/payees/register"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((path) => ({ url: `${config.siteUrl}${path}` }));
}
