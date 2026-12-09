import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { isDbConfigured } from "@/lib/db";
import { listDemandes } from "@/lib/queries";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const pages = ["", "/demandes", "/annuaire", "/demandes/nouvelle", "/annuaire/inscription", "/cgu", "/confidentialite", "/mentions-legales"]
    .map((p) => ({ url: `${SITE.url}${p}` }));
  if (!isDbConfigured) return pages;
  const demandes = await listDemandes({}, 1000);
  return [...pages, ...demandes.map((d) => ({ url: `${SITE.url}/demandes/${d.id}`, lastModified: d.created_at }))];
}
