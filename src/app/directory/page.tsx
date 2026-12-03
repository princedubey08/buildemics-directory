import Link from "next/link";
import { ResearcherBadge } from "@/components/ResearcherBadge";
import { gradeLevels } from "@/lib/profile";
import { listPublicProfiles, publicGrade } from "@/lib/public-profiles";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;
const labels = { skill: "Skill", subject: "Subject", grade: "Grade level", project: "Project" } as const;
type Filter = keyof typeof labels;
const filters = Object.keys(labels) as Filter[];

export default async function Directory({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const param = (key: string) => typeof params[key] === "string" ? params[key].trim().slice(0, 200) : "";
  const query = param("q");
  const profiles = (await listPublicProfiles()).map(profile => ({
    ...profile,
    tags: {
      skill: profile.skills ?? [], subject: profile.subjects ?? [], grade: [publicGrade(profile.gradeLevel)],
      project: (profile.projects ?? []).flatMap(project => project.title ? [project.title] : []),
    },
  }));
  const options = (key: Filter) => key === "grade" ? gradeLevels :
    [...new Set(profiles.flatMap(profile => profile.tags[key]))].sort((a, b) => a.localeCompare(b));
  const results = profiles.filter(profile => {
    const searchable = [profile.name, profile.headline, profile.school, ...Object.values(profile.tags).flat(),
      ...(profile.projects ?? []).map(project => project.description)].filter(Boolean).join(" ").toLowerCase();
    return searchable.includes(query.toLowerCase()) &&
      filters.every(key => !param(key) || profile.tags[key].some(value => value === param(key)));
  });
  const active = filters.filter(key => param(key));
  const firstResearcher = results.findIndex(profile => profile.isResearcher);

  return <>
    <h1 className="mb-6 text-4xl font-semibold tracking-tight">Student directory</h1>
    <form action="/directory" id="filters-bar" data-testid="filters-bar" className="grid gap-4 rounded-2xl bg-lavender p-4 sm:p-6">
      <label>Search students
        <input id="search-input" data-testid="search-input" name="q" type="search" maxLength={200}
          defaultValue={query} className="field" placeholder="Name, skill, subject or project" />
      </label>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {filters.map(key => <label key={key}>{labels[key]}
          <select name={key} defaultValue={param(key)} className="field">
            <option value="">All</option>
            {options(key).map(value => <option key={value}>{value}</option>)}
          </select>
        </label>)}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="primary">Apply filters</button>
        <Link href="/directory" className="secondary">Clear</Link>
      </div>
    </form>
    {active.length > 0 && <ul aria-label="Active filters" className="mt-4 flex flex-wrap gap-2">
      {active.map((key, index) => {
        const remaining = new URLSearchParams(query ? { q: query } : {});
        active.filter(filter => filter !== key).forEach(filter => remaining.set(filter, param(filter)));
        const href = remaining.size ? `/directory?${remaining}` : "/directory";
        return <li key={key}><Link href={href} id={index === 0 ? "filter-chip-active" : undefined} data-testid="filter-chip-active"
          aria-label={`Remove ${labels[key]} filter: ${param(key)}`} className="primary">
          {labels[key]}: {param(key)} <span aria-hidden className="ml-2">×</span>
        </Link></li>;
      })}
    </ul>}
    <div id="directory-grid" data-testid="directory-grid" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {results.length === 0 && <p className="col-span-full rounded-2xl bg-white p-6">No students match your search</p>}
      {results.map((profile, index) => <Link key={profile.slug} href={`/students/${encodeURIComponent(profile.slug)}`}
        prefetch={false} id={index === 0 ? "student-card" : undefined} data-testid="student-card"
        className="grid content-start gap-3 break-words rounded-2xl border border-transparent bg-lavender p-5 hover:border-spark">
        <h2 className="text-xl font-semibold">{profile.name || "Student"}</h2>
        {profile.isResearcher && <div><ResearcherBadge withId={index === firstResearcher} /></div>}
        {profile.headline && <p>{profile.headline}</p>}
        <p className="text-sm">{[profile.school, publicGrade(profile.gradeLevel)].filter(Boolean).join(" · ")}</p>
      </Link>)}
    </div>
  </>;
}
