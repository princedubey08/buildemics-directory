import { connectDB } from "@/lib/db";
import { gradeLevelSchema, type Card, type Project } from "@/lib/profile";
import { Profile } from "@/models/Profile";

const visibility = { consent: true, published: true };
const cardProjection = {
  _id: 0, slug: 1, name: 1, headline: 1, gradeLevel: 1, skills: 1, subjects: 1, isResearcher: 1,
  school: { $cond: [{ $eq: ["$privacy.hideSchool", false] }, "$school", "$$REMOVE"] },
};
const projectProjection = { "projects.title": 1, "projects.description": 1 };

export type DirectoryProfile = {
  slug: string;
  name?: string;
  headline?: string;
  school?: string;
  gradeLevel?: Card["gradeLevel"];
  skills?: string[];
  subjects?: string[];
  projects?: Pick<Project, "title" | "description">[];
  isResearcher?: boolean;
};

export function publicGrade(value: DirectoryProfile["gradeLevel"]) {
  const grade = gradeLevelSchema.safeParse(value);
  return grade.success ? grade.data : "Other";
}

export function safePublicLink(value?: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export async function listPublicProfiles() {
  await connectDB();
  return Profile.aggregate<DirectoryProfile>([
    { $match: visibility },
    { $set: { isResearcher: { $eq: ["$isResearcher", true] } } },
    { $sort: { isResearcher: -1, createdAt: -1, _id: -1 } },
    { $project: { ...cardProjection, ...projectProjection } },
  ]);
}

type PublicProfile = Omit<DirectoryProfile, "projects"> & {
  about?: string;
  email?: string;
  links?: string[];
  projects?: Project[];
};

export async function getPublicProfile(slug: string) {
  await connectDB();
  const [profile] = await Profile.aggregate<PublicProfile>([
    { $match: { ...visibility, slug } },
    { $limit: 1 },
    { $project: {
      ...cardProjection, ...projectProjection, "projects.link": 1, about: 1, links: 1,
      email: { $cond: [{ $eq: ["$privacy.hideEmail", false] }, "$email", "$$REMOVE"] },
    } },
  ]);
  return profile;
}

export async function listPublicSlugs() {
  await connectDB();
  return Profile.find(visibility, { _id: 0, slug: 1 }).lean();
}

export async function getPublicSlugForLegacyUrl(legacySlug: string) {
  await connectDB();
  return Profile.findOne({ ...visibility, legacySlug }, { _id: 0, slug: 1 }).lean();
}
