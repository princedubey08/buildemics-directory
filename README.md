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
