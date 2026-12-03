import { requiredEnv } from "@/lib/env";

export function siteUrl(path: string) {
  return new URL(path, requiredEnv("NEXT_PUBLIC_SITE_URL")).href;
}

export function studentPath(slug: string) {
  return `/students/${encodeURIComponent(slug)}`;
}
