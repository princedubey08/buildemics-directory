import { getPublicSlugForLegacyUrl } from "@/lib/public-profiles";
import { legacySlugPattern } from "@/lib/profile-slug.mjs";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = legacySlugPattern.test(slug) ? await getPublicSlugForLegacyUrl(slug) : null;
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
  if (!profile?.slug) return new Response("Profile not found", { status: 404, headers });
  return new Response(null, {
    status: 301, headers: { ...headers, Location: `/students/${encodeURIComponent(profile.slug)}` },
  });
}
