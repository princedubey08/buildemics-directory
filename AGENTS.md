# Buildemics Student Directory

## Goal
Public directory of Buildemics student profile cards (like zynd.ai: searchable
cards that open to a detail page). Buildemics pairs school students with PhD
mentors for research projects. Students who completed a programme are featured
first. Any student can create a profile.

## User flow (must work end to end on the live link)
1. Log in: email/password or Google.
2. Open profile: student goes to their profile section (/dashboard).
3. Give consent: clear opt-in with this exact label:
   "Show my profile in the Buildemics public directory."
   Nothing is public without it. It can be turned off at any time.
4. Upload: resume (PDF) and/or projects (links, files or short descriptions).
5. AI builds the card: LLM reads the uploads and generates a structured profile
   (name, school and grade, headline, skills, research and projects, links).
   Student reviews and edits it before publishing.
6. Publish: card appears in the public directory as an interactive card that
   opens to a full profile page with its own URL.
7. Browse: anyone can search and filter (skill, subject, grade, project)
   WITHOUT logging in.

## Requirements
MUST HAVE
- Working login, profile page, consent toggle.
- Resume + project upload; AI turns them into a structured, editable profile.
- Public directory of interactive cards; each opens a profile page with its own URL.
- "Buildemics Researcher" badge for students who completed a programme, shown
  first. A simple admin flag is enough.
- LLM-indexable: server-rendered profile pages, clean URLs, schema.org Person
  JSON-LD, sitemap, llms.txt. Keep a list of anything extra we do.
- Buildemics brand colours, Inter font, mobile-friendly layout.
- Deployed on a public URL.
NICE TO HAVE
- Semantic search (optional, last).
- Per-field privacy (hide school name, email).
- Share button + Open Graph image per profile.
- Seed data: 8-10 sample profiles.

## Stack (do not change without asking)
Next.js App Router + TypeScript, Tailwind, MongoDB Atlas + Mongoose,
Auth.js v5 (JWT sessions, Google + Credentials), Zod, groq-sdk, unpdf.
Deploy on Vercel. Resume PDFs are parsed in memory and NOT stored.

## UI and brand rules (MANDATORY)
Font: Inter via next/font. Define colours ONCE as Tailwind tokens and use only
the tokens (never raw hex in components):
spark #5C1FD0, deep #2F1AA3, lilac #BA8CEE, ink #252829, chalk #F1F5F6,
lavender #F4F2FF.
Purple is an ACCENT. Most of every screen is chalk/white with ink text.
Only the hero and footer use dark/gradient sections.

Colour map. Each element gets the stable `id` shown (use kebab-case ids exactly
as written; add `data-testid` with the same value):

| Colour | Use | Components (id) |
|---|---|---|
| chalk | Page background | body/app wrapper (`app-root`) |
| ink | All body text and headings | all text by default |
| spark | Primary buttons, links, accents, focus rings, active filter chips | `btn-primary`, `btn-login`, `btn-signup`, `btn-save-profile`, `btn-publish`, `btn-generate-card`, text links, `filter-chip-active`, `consent-toggle-on` |
| deep | Dark sections, gradient end | `hero` (gradient lilac -> deep), `site-footer` (deep bg, white text) |
| lilac | Highlights, gradient start | `hero` gradient start, `badge-researcher` (lilac bg, deep text), skill tag hover/highlight |
| lavender | Tinted cards and surfaces | `student-card`, `profile-header`, `dashboard-panel`, `consent-panel`, `filters-bar`, `skill-tag` |

Other component ids: `navbar`, `search-input`, `directory-grid`,
`profile-page`, `profile-skills`, `profile-projects`, `profile-links`,
`btn-share`, `resume-upload`, `project-form`, `profile-edit-form`,
`privacy-hide-school`, `privacy-hide-email`, `consent-toggle`, `admin-table`.
Rules: white text only on spark/deep backgrounds; secondary buttons are
outlined spark on chalk/white; check contrast; mobile-first (cards 1 column on
phones, 2 on tablets, 3 on desktop); touch targets >= 44px.

## Hard rules
1. Every public query (directory, profile page, sitemap, search) MUST filter
   `consent: true AND published: true`. Consent off = 404 + out of sitemap.
2. Profile pages are server-rendered at /students/[slug] with schema.org
   Person JSON-LD, generateMetadata, and an Open Graph image.
3. Also required: app/sitemap.ts, app/robots.ts, public/llms.txt.
4. Researcher badge = admin flag `isResearcher`, sorted first. Admins are users
   whose email is in ADMIN_EMAILS.
5. LLM output validated with Zod. Prompt rules: never invent facts, use null
   for missing fields, cap resume text ~12k chars. Retry once on invalid JSON.
   Unreadable/scanned PDF -> friendly message, let user fill manually.
6. Secrets are server-side only. Never hardcode keys. Never commit .env.
7. Per-field privacy: student can hide school name and email.

## Env vars
Create `.env` and `.env.example` with these keys and EMPTY secret values
(non-secret defaults allowed: NEXT_PUBLIC_SITE_URL=http://localhost:3000,
AUTH_URL=http://localhost:3000, AUTH_TRUST_HOST=true,
GROQ_MODEL=llama-3.3-70b-versatile). Never invent real secrets. Fail with a
clear error if a required var is missing.
Keys: NEXT_PUBLIC_SITE_URL, MONGODB_URI, AUTH_SECRET, AUTH_URL,
AUTH_TRUST_HOST, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, GROQ_API_KEY,
GROQ_MODEL, ADMIN_EMAILS.

## Working rules
- Do ONE step at a time, then STOP and wait for me to say "next".
- Only use packages/APIs you are sure exist. If unsure, say so and ask.
- Check installed versions in package.json before writing library code.
- After each step run `npm run build` and `npm run lint`; fix errors first.
- At the end of each step give: files created, how to test, what could be wrong,
  and which items of the User flow / Requirements are now done.
- Keep code small and readable. No features I did not ask for.
- Do not rename or delete files without asking.