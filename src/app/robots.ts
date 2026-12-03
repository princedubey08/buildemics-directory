import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/dashboard", "/admin", "/api"];
  return {
    rules: ["*", "GPTBot", "PerplexityBot", "Google-Extended", "ClaudeBot", "OAI-SearchBot", "ChatGPT-User"]
      .map(userAgent => ({ userAgent, allow: "/", disallow })),
    sitemap: siteUrl("/sitemap.xml"),
  };
}
