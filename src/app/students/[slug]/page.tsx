import { cache } from "react";
import type { Metadata } from "next";
import { ShareProfile } from "@/components/ShareProfile";
import { siteUrl, studentPath } from "@/lib/site-url";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ResearcherBadge } from "@/components/ResearcherBadge";
import { getPublicProfile, publicGrade, safePublicLink } from "@/lib/public-profiles";

export const dynamic = "force-dynamic";

const loadProfile = cache(getPublicProfile);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const profile = await loadProfile((await params).slug);
  if (!profile) return { title: "Profile not found", robots: { index: false, follow: false } };
  const title = `${profile.name || "Student"} | Buildemics Student Directory`;
  const description = profile.headline || profile.about?.slice(0, 160) || "Explore this student's research and projects.";
  const path = studentPath(profile.slug);
  const url = siteUrl(path);
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, images: [{ url: siteUrl(`${path}/opengraph-image`), width: 1200, height: 630 }] },
  };
}

export default async function StudentPage({ params }: { params: Promise<{ slug: string }> }) {
  const profile = await loadProfile((await params).slug);
  if (!profile) notFound();
  const links = (profile.links ?? []).flatMap(value => safePublicLink(value) ?? []);
  const skills = [...new Set(profile.skills ?? [])];

  const url = siteUrl(studentPath(profile.slug));
  const person = {
    "@context": "https://schema.org", "@type": "Person", url,
    name: profile.name || "Student",
    description: [profile.headline || profile.about, profile.isResearcher ? "Buildemics Researcher" : null].filter(Boolean).join(" · ") || undefined,
    affiliation: profile.school ? { "@type": "EducationalOrganization", name: profile.school } : undefined,
    email: profile.email || undefined,
    knowsAbout: [...new Set([...skills, ...(profile.subjects ?? [])])],
    sameAs: links.length ? links : undefined,
  };

  return <article id="profile-page" data-testid="profile-page" className="mx-auto grid max-w-3xl gap-6 break-words">
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(person).replace(/</g, "\\u003c"),
    }} />
    <Link href="/directory" className="text-link justify-self-start">Back to directory</Link>
    <header id="profile-header" data-testid="profile-header" className="grid gap-3 rounded-2xl bg-lavender p-6">
      <h1 className="text-4xl font-semibold tracking-tight">{profile.name || "Student"}</h1>
      {profile.isResearcher && <div><ResearcherBadge /></div>}
      {profile.headline && <p>{profile.headline}</p>}
      <p>{[profile.school, publicGrade(profile.gradeLevel)].filter(Boolean).join(" · ")}</p>
      {profile.email && <p>{profile.email}</p>}
      <ShareProfile url={url} title={profile.name || "Buildemics student profile"} />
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
