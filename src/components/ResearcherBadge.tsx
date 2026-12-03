export function ResearcherBadge({ withId = true }: { withId?: boolean }) {
  return <span id={withId ? "badge-researcher" : undefined} data-testid="badge-researcher"
    className="inline-block rounded-full bg-lilac px-3 py-1 text-sm font-semibold text-deep">
    Buildemics Researcher
  </span>;
}
