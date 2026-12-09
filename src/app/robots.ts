import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/acces", "/signaler", "/demandes/*/gerer", "/annuaire/*/gerer"],
    },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
