import type { MetadataRoute } from "next";
import { listPublicSlugs } from "@/lib/public-profiles";
import { siteUrl, studentPath } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const profiles = await listPublicSlugs();
  return [
    { url: siteUrl("/directory") },
    ...profiles.flatMap(({ slug }) => slug ? [{ url: siteUrl(studentPath(slug)) }] : []),
  ];
}
