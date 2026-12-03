import { notFound } from "next/navigation";
import Link from "next/link";
import { ResearcherBadge } from "@/components/ResearcherBadge";
import { getPublicProfile, publicGrade, safePublicLink } from "@/lib/public-profiles";

export const dynamic = "force-dynamic";

export default async function StudentPage({ params }: { params: Promise<{ slug: string }> }) {
  const profile = await getPublicProfile((await params).slug);
  if (!profile) notFound();
  const links = (profile.links ?? []).flatMap(value => safePublicLink(value) ?? []);
  const skills = [...new Set(profile.skills ?? [])];

  return <article id="profile-page" data-testid="profile-page" className="mx-auto grid max-w-3xl gap-6 break-words">
    <Link href="/directory" className="text-link justify-self-start">Back to directory</Link>
    <header id="profile-header" data-testid="profile-header" className="grid gap-3 rounded-2xl bg-lavender p-6">
      <h1 className="text-4xl font-semibold tracking-tight">{profile.name || "Student"}</h1>
      {profile.isResearcher && <div><ResearcherBadge /></div>}
      {profile.headline && <p>{profile.headline}</p>}
      <p>{[profile.school, publicGrade(profile.gradeLevel)].filter(Boolean).join(" · ")}</p>
      {profile.email && <p>{profile.email}</p>}
    </header>
    {profile.about && <section className="rounded-2xl bg-white p-6">
      <h2 className="mb-3 text-xl font-semibold">About and research</h2>
      <p className="whitespace-pre-line">{profile.about}</p>
    </section>}
    {(skills.length > 0 || !!profile.subjects?.length) && <section id="profile-skills" data-testid="profile-skills" className="grid gap-3 rounded-2xl bg-white p-6">
      <h2 className="text-xl font-semibold">Skills and subjects</h2>
      <ul className="flex flex-wrap gap-2">
        {skills.map((skill, index) => <li key={skill} id={index === 0 ? "skill-tag" : undefined} data-testid="skill-tag"
          className="rounded-full bg-lavender px-3 py-1 hover:bg-lilac">{skill}</li>)}
      </ul>
      {!!profile.subjects?.length && <p>{profile.subjects.join(" · ")}</p>}
    </section>}
    {!!profile.projects?.length && <section id="profile-projects" data-testid="profile-projects" className="grid gap-4 rounded-2xl bg-white p-6">
      <h2 className="text-xl font-semibold">Projects</h2>
      {profile.projects.map((project, index) => {
        const href = safePublicLink(project.link);
        return <div key={index} className="rounded-xl border border-ink/20 p-4">
          <h3 className="font-semibold">{project.title || "Project"}</h3>
          {project.description && <p className="whitespace-pre-line">{project.description}</p>}
          {href && <a href={href} className="text-link">View project</a>}
        </div>;
      })}
    </section>}
    {links.length > 0 && <section id="profile-links" data-testid="profile-links" className="rounded-2xl bg-white p-6">
      <h2 className="text-xl font-semibold">Links</h2>
      <ul>{[...new Set(links)].map(href => <li key={href}><a href={href} className="text-link">{href}</a></li>)}</ul>
    </section>}
  </article>;
}
