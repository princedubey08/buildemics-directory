import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Profile } from "@/models/Profile";
import { ProfileEditor } from "@/components/ProfileEditor";

export default async function Dashboard() {
  const user = (await auth())?.user;
  if (!user?.id || !user.email) redirect("/login");
  await connectDB();
  const p = await Profile.findOneAndUpdate({ _id: user.id }, {
    $setOnInsert: { slug: randomUUID() }, $set: { email: user.email },
  }, { upsert: true, new: true }).lean();
  const card = {
    name: p.name ?? null, school: p.school ?? null, grade: p.grade ?? null,
    gradeLevel: p.gradeLevel ?? "Other",
    headline: p.headline ?? null, about: p.about ?? null, skills: p.skills,
    subjects: p.subjects, links: p.links, projects: p.projects.map(project => ({
      title: project.title ?? null, link: project.link ?? null, description: project.description ?? null,
    })),
  };
  return <section id="dashboard-panel" data-testid="dashboard-panel" className="mx-auto max-w-4xl rounded-3xl bg-lavender p-4 sm:p-8">
    <h1 className="text-3xl font-semibold tracking-tight">Your profile</h1>
    <p className="mt-2 break-words">Signed in as {user.email}</p>
    {user.role === "admin" && <Link href="/admin" className="text-link">Open admin area</Link>}
    <ProfileEditor initial={card} privacy={{ hideEmail: p.privacy?.hideEmail ?? true, hideSchool: p.privacy?.hideSchool ?? true }}
      consent={p.consent} published={p.published} />
  </section>;
}
