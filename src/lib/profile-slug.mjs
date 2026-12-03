export const legacySlugPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function* slugCandidates(name) {
  const base = (name ?? "").normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").slice(0, 80).replace(/^-+|-+$/g, "") || "student";
  yield legacySlugPattern.test(base) ? `${base}-2` : base;
  for (let suffix = legacySlugPattern.test(base) ? 3 : 2; ; suffix++) {
    yield `${base}-${suffix}`;
  }
}
