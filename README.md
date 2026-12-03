# Buildemics Student Directory

## Profile URL migration

Before deploying the readable-slug change to an existing database, run
`node --env-file=.env scripts/migrate-profile-slugs.mjs` with the intended
MongoDB connection configured. Run this during a maintenance window so the
previous application cannot create or republish profiles mid-migration.
The command can be rerun. It preserves UUID aliases for migrated profiles.
Existing unpublished UUID drafts retain their alias when they next publish.
Names without usable ASCII characters receive a `student` slug with a numeric
suffix as needed.

## LLM indexing: what we did

- Server-rendered profile pages with stable, readable URLs and absolute canonicals.
- Privacy-aware schema.org Person JSON-LD and per-profile Open Graph previews.
- A dynamic sitemap and crawler rules, plus `/llms.txt` linking to discovery endpoints.
- Visibility checks on profile pages, legacy redirects, previews, and sitemap entries.
- Noindex for unavailable profiles. Private dashboard, admin, and API paths are disallowed in robots.txt.

## Local setup

1. Use Node.js 22 and run `npm ci`.
2. Create `.env` from `.env.example` if it does not exist. Set `MONGODB_URI` and generate a private `AUTH_SECRET` with `openssl rand -base64 32`. Keep the local URL values at `http://localhost:3000`.
3. Set `GROQ_API_KEY` and a JSON-mode-capable `GROQ_MODEL` to enable draft generation. Set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` for Google sign-in, with `http://localhost:3000/api/auth/callback/google` registered on the OAuth client. Set `ADMIN_EMAILS` to a comma-separated list of verified Google account addresses.
4. For an existing database created before readable profile slugs, follow the migration instructions above. Run `npm run dev` and open `http://localhost:3000`. Run `npm run build` and `npm run lint` before deployment.

## Fictional profiles

Run `node --env-file=.env scripts/seed.mjs` to upsert nine fictional profiles. They are public, have no account or email, and can be removed with `node --env-file=.env scripts/seed.mjs --remove`. A sample slug collision with an existing non-seeded profile is skipped. Check which database the URI targets before running either command.

## Netlify + Atlas + Google OAuth deployment checklist

- [ ] Connect the repository to Netlify and use its Next.js/OpenNext integration. Use Node.js 22, `npm run build`, and the Next.js deployment output. Deploy as a server-rendered app. [Next.js on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)
- [ ] Create a dedicated Atlas database user scoped to the application database and add the deployment runtime's permitted outbound addresses to the Atlas IP access list. If using Netlify Private Connectivity, allowlist all listed function IPs for the chosen region. [Atlas IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/) · [Netlify Private Connectivity](https://docs.netlify.com/manage/security/private-connectivity/)
- [ ] Set the Netlify build/runtime environment variables from `.env.example`. Use the production HTTPS origin for `NEXT_PUBLIC_SITE_URL` and `AUTH_URL`, set `AUTH_TRUST_HOST=true`, and configure Atlas, Auth.js, Google, Groq, and `ADMIN_EMAILS`. Store credentials in the deployment environment.
- [ ] Add the exact production callback `https://<production-host>/api/auth/callback/google` to the Google web OAuth client. Finish the consent screen setup and configure test users if the app is in testing mode. [Google OAuth](https://developers.google.com/identity/protocols/oauth2/web-server)
- [ ] Migrate existing profile slugs before deploying this version against an existing database. Replace the privacy contact placeholder before launch. Seed only where fictional profiles should be public.
- [ ] On the live HTTPS URL, test both sign-in methods, upload and generation, publish/unpublish, consent withdrawal, anonymous search, profile and UUID URLs, sitemap, preview, and researcher toggling. Verify that credentials sign-in using an allowlisted address still has student access only.

## What I would build next

Add pagination and indexed directory queries as the profile count grows.
