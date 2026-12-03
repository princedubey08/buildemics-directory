import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Profile } from "@/models/Profile";

const changeSchema = z.object({
  id: z.string().regex(/^[0-9a-f]{24}$/i),
  isResearcher: z.boolean(),
}).strict();

export async function PATCH(request: Request) {
  if ((await auth())?.user.role !== "admin") {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }

  const change = changeSchema.safeParse(await request.json().catch(() => null));
  if (!change.success) {
    return Response.json({ error: "Invalid researcher update." }, { status: 400 });
  }

  await connectDB();
  const { id, isResearcher } = change.data;
  const result = await Profile.updateOne({ _id: id }, { $set: { isResearcher } });
  if (!result.matchedCount) return Response.json({ error: "Profile not found." }, { status: 404 });
  return Response.json({ isResearcher });
}
