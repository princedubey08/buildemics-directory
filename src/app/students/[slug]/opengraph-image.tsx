import { ImageResponse } from "next/og";
import { getPublicProfile } from "@/lib/public-profiles";
import theme from "../../../../tailwind.config";

export const dynamic = "force-dynamic";
export const alt = "Buildemics student profile";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const profile = await getPublicProfile((await params).slug);
  const headers = { "Cache-Control": "private, no-store" };
  if (!profile) return new Response("Profile not found", { status: 404, headers });
  const colors = theme.theme.extend.colors;
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center",
      width: "100%", height: "100%", padding: 70, background: colors.lavender, color: colors.ink, borderTop: `18px solid ${colors.spark}` }}>
      <div style={{ color: colors.spark, fontSize: 32 }}>Buildemics Student Directory</div>
      <div style={{ fontSize: 62, fontWeight: 700, marginTop: 26 }}>{profile.name?.slice(0, 90) || "Student"}</div>
      {profile.headline && <div style={{ fontSize: 30, marginTop: 20 }}>{profile.headline.slice(0, 160)}</div>}
      {profile.isResearcher && <div style={{ color: colors.deep, background: colors.lilac, alignSelf: "flex-start",
        padding: "10px 20px", marginTop: 28, borderRadius: 28, fontSize: 24 }}>Buildemics Researcher</div>}
    </div>,
    { ...size, headers }
  );
}
