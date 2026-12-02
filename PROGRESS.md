# Buildemics Student Directory — development checkpoint

## Project Overview

Buildemics pairs school students with PhD mentors for research projects. This project gives any student a way to create and review a profile, opt in to publication, and share a public profile URL. Visitors will be able to search and filter student cards without an account. Students who completed a Buildemics programme appear first.

## Original Development Plan

1. **Foundation.** Scaffold Next.js with TypeScript, App Router, Tailwind, and `src/`. Set up the six brand tokens, Inter via next/font, chalk background, navbar, footer, and gradient landing hero with a spark CTA. Add the environment files, cached Mongoose connection, User model, Auth.js v5 Google and bcrypt credentials login, JWT sessions, admin allowlist, and route protection for dashboard and admin.
2. **Profile, consent, and AI.** Add the Profile model, dashboard, exact opt-in label, resume PDF upload, manual projects, Groq JSON generation, Zod validation and retry, editable review, privacy flags, and publish/unpublish. Apply the colour and ID map.
3. **Public directory and profiles.** Server-render searchable lavender cards at `/directory`. Filter by skill, subject, grade, and project. Sort researchers first and then newest. Add a lilac/deep ResearcherBadge and responsive 1/2/3-column layout. Server-render `/students/[slug]` with field privacy and a 404 for profiles that fail the public visibility filter.
4. **LLM indexing and sharing.** Add schema.org Person JSON-LD, canonical metadata, a consented and published sitemap, robots rules allowing GPTBot, PerplexityBot, Google-Extended, and ClaudeBot, and `public/llms.txt`. Add a branded per-profile Open Graph image, share button, noindex for non-public profiles, and a short README list of indexing work.
5. **Admin, seed, and deploy.** Allow admins to toggle `isResearcher` in `admin-table`. Add `scripts/seed.ts` with nine realistic sample profiles, including several researchers. Document setup and deployment on Vercel, covering Atlas network access, environment variables, and Google OAuth redirect URLs. Deploy publicly and audit every AGENTS.md requirement.

## Completed Work

### Step 1 — Foundation

- Next.js 15 App Router, React 19, TypeScript, Tailwind 3, ESLint, and npm scripts. Inter is loaded through next/font/local from the installed font package.
- Shared chalk layout, white navbar, deep footer, and lilac-to-deep landing hero with spark signup CTA. Existing mapped IDs have matching test IDs.
- Auth.js v5 beta with JWTs, email/password signup and login via bcryptjs, Google sign-in, logout, User persistence, and dashboard/admin guards. Admin access requires a verified Google account whose email matches `ADMIN_EMAILS`. Accounts are scoped by provider.
- Cached Mongoose connection and environment template. `.env` is ignored and `.env.example` declares the expected keys with blank secrets.

### Step 2 — Profile, consent, and AI

- Dashboard initializes the signed-in student's private profile. The model uses the owner's ObjectId, a stable UUID slug, timestamps, email, structured card fields, consent, publication, researcher flag, and school/email privacy settings. Both privacy flags default to hidden.
- Students can upload a resume PDF or enter project titles, URLs and descriptions, review generated fields, edit manually, save privately, publish with consent, or unpublish. Saving a private draft clears publication. Withdrawing consent atomically clears publication. Re-enabling consent requires a separate publish action.
- Authenticated AI generation extracts PDFs with unpdf in memory, with a 4,000,000-byte limit, a 60-page limit, and a 12,000-character limit on text sent to Groq. The Groq model runs in JSON mode and Zod validates its output, with one retry for invalid output. Prompts treat source text as data, prohibit invented facts, and use null for missing facts.
- Step 2 feedback update validates the model's `isResume` decision. Structured errors cover short or scanned PDFs, unrelated material, invalid files, size and page limits, busy Groq, and invalid AI output. A sparse successful draft carries a `LIMITED_INFO` notice. Generation disables the button and shows “Reading your resume...”. An accessible toast provides the next step, closes manually or after six seconds, and uses the mapped brand colours. Failed generation preserves the editor. Only a validated draft replaces its content.
- Earlier verification passed build and lint, local email/password signup and login, dashboard/admin guards, consent and publish transitions, PDF extraction, and all eight generation outcomes using temporary MongoDB and a local Groq stub. Live Groq, Google OAuth, Atlas connectivity, and browser rendering of the feedback update remain unverified. Step 1 dependency installation reported one moderate and one high advisory. No deployment has been verified.

## Current Project State

| Area | Entry points |
|---|---|
| Public shell | `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css` |
| Authentication | `src/auth.ts`, `src/auth.config.ts`, `src/middleware.ts`, `src/models/User.ts`, `src/app/actions.ts`, `src/components/AccountForm.tsx` |
| Account routes | `/login`, `/signup`, `/api/auth/[...nextauth]`, protected `/dashboard` and `/admin`. Admin currently renders a placeholder. |
| Profiles | `src/models/Profile.ts`, `src/lib/profile.ts`, `src/app/dashboard/page.tsx`, `src/components/ProfileEditor.tsx`, `PATCH /api/profile` |
| Generation | `POST /api/ai/generate` in `src/app/api/ai/generate/route.ts` |
| Configuration | `src/lib/db.ts`, `src/lib/env.ts`, `.env.example`, `.gitignore`, Tailwind, PostCSS, TypeScript, ESLint, and npm manifests |

There are two Profile query sites. The dashboard reads or initializes the profile with `_id: user.id`. The profile API updates by `_id: owner`, adding `consent: true` for publication. Both IDs come from the signed-in session. There are currently zero public Profile queries.

## Git Checkpoint

- Branch at inspection: `main`, tracking `origin/main`.
- Latest implementation commit before this document: `f3505ace2728a6553224d19d432442918e6b2bc4` — Step 2b: AI error handling and toasts.
- Previous commit: `3fc8d87bb6afbef87c61e7920271d652195c951b` — step 1 : foundation and auth.
- The working tree was clean before creating this document. A documentation-only checkpoint commit may follow the implementation commit above.

## Pending Work

- **Step 3:** Add the public directory, filters and keyword search, linked student cards, researcher badge and ordering, and profile detail pages. Enforce both visibility flags in every public Profile query and apply school/email privacy when rendering. Verify anonymous browsing, 404s and removal from search after consent withdrawal, and the mobile/tablet/desktop layouts.
- **Step 4:** Add JSON-LD, canonical metadata and noindex, sitemap, robots, llms.txt, profile Open Graph image and share button. Document the indexing work in README.
- **Step 5:** Add the researcher toggle and admin table, seed nine profiles, write setup and deployment instructions, deploy with Vercel and MongoDB Atlas, and audit all requirements against the public URL. Semantic search remains optional and last.

## Next Action

Resume with **Step 3 — Public directory and profile pages**, once explicitly requested.

## Important Instructions

- Preserve the user flow: sign in → dashboard → explicit consent → PDF and/or project input → AI draft → student review and edits → publish → anonymous search and browsing.
- Use the exact opt-in label “Show my profile in the Buildemics public directory.” Every public Profile query, including search, detail, metadata, Open Graph and sitemap, must require `consent: true` and `published: true`. Consent withdrawal must cause a 404 and removal from the sitemap. Apply school/email privacy in public output.
- Follow the complete UI map in AGENTS.md. Use Inter via next/font and the existing `spark`, `deep`, `lilac`, `ink`, `chalk`, and `lavender` tokens. Keep chalk/white surfaces, ink text, spark actions and focus rings, lavender cards/tags/filters, a lilac/deep researcher badge, and dark sections limited to the hero and footer. Use the exact kebab-case IDs with matching `data-testid`, including `student-card`, `search-input`, `directory-grid`, `filters-bar`, `filter-chip-active`, `badge-researcher`, `skill-tag`, `profile-page`, `profile-header`, `profile-skills`, `profile-projects`, and `profile-links`. Use outlined spark secondary buttons, check contrast, and keep touch targets at least 44px.
- Keep the existing stack. Check package versions before adding library code. Keep changes small, readable and scoped. Preserve server-only secrets and the ignored `.env`. Ask before renaming or deleting files.
- Do one requested step at a time. Run `npm run build` and `npm run lint`, fix failures, summarize files, testing, risks and requirement coverage, then stop.

## HOW TO RESUME

At the beginning of the next development session, read AGENTS.md, PROGRESS.md, and the original master prompt. Inspect the current Git state and existing implementation. Verify that Steps 1 and 2 are already completed. Do not repeat or rebuild completed work. Resume directly from Step 3 and execute ONLY the step explicitly requested by the user. After completing that step, run build and lint, summarize the changes, testing instructions, risks, and completed requirements, then STOP and wait for the user's instruction.
