import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { cardSchema, privacySchema } from "@/lib/profile";
import { legacySlugPattern, slugCandidates } from "@/lib/profile-slug.mjs";
import { Profile } from "@/models/Profile";

const edits = { card: cardSchema, privacy: privacySchema };
const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("consent"), enabled: z.boolean() }).strict(),
  z.object({ action: z.literal("unpublish") }).strict(),
  z.object({ action: z.literal("save"), ...edits }).strict(),
  z.object({ action: z.literal("publish"), ...edits }).strict(),
]);

export async function PATCH(request: Request) {
  const owner = (await auth())?.user.id;
  if (!owner) return Response.json({ error: "Log in to edit your profile." }, { status: 401 });
  const parsed = command.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues.map(i => i.path.join(".") + " — " + i.message).join("\n") }, { status: 400 });
  const input = parsed.data;
  const publishing = input.action === "publish";
  if (publishing && !input.card.name) return Response.json({ error: "Add your name before publishing." }, { status: 400 });
  let changes;
  if (input.action === "consent") {
    changes = input.enabled ? { consent: true } : { consent: false, published: false };
  } else if (input.action === "unpublish") {
    changes = { published: false };
  } else {
    changes = { ...input.card, privacy: input.privacy, published: publishing };
  }
  await connectDB();
  const ownerFilter = { _id: owner, ...(publishing ? { consent: true } : {}) };
  const options = { new: true, runValidators: true, projection: { consent: 1, published: 1 } };
  if (input.action === "publish") {
    await Profile.init();
    const candidates = slugCandidates(input.card.name);
    let candidate = candidates.next().value!;
    while (true) {
      const current = await Profile.findOne(ownerFilter, { slug: 1 }).lean();
      if (!current) break;
      const legacy = current.slug && legacySlugPattern.test(current.slug) ? current.slug : undefined;
      const slugFields = !current.slug || legacy
        ? { slug: candidate, ...(legacy ? { legacySlug: legacy } : {}) } : {};
      try {
        const result = await Profile.findOneAndUpdate(
          { ...ownerFilter, slug: current.slug ?? null },
          { $set: { ...changes, ...slugFields } }, options
        ).lean();
        if (result) return Response.json({ consent: result.consent, published: result.published });
      } catch (error) {
        if (!(error instanceof Error && "code" in error && error.code === 11000 &&
          "keyPattern" in error && (error.keyPattern as { slug?: number }).slug)) throw error;
        candidate = candidates.next().value!;
      }
    }
    return Response.json({ error: "Refresh your dashboard and check consent before publishing." }, { status: 409 });
  }
  const result = await Profile.findOneAndUpdate(ownerFilter, { $set: changes }, options).lean();
  if (!result) return Response.json({ error: "Refresh your dashboard and check consent before publishing." }, { status: 409 });
  return Response.json({ consent: result.consent, published: result.published });
}
