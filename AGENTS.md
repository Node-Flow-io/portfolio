# Project notes for AI coding agents

Read this first. It is the memory of this project between sessions.

## Owner and conventions
- Owner: **Ahmed Sabry**. Author every commit as `Ahmed Sabry <ahmedashryx@gmail.com>`.
- Never add AI names or attribution lines (no Co-Authored-By, no "Generated with…") to commits, PRs, branches or files.
- Talk to the owner in clear Egyptian Arabic; keep code, commits and PRs in English.
- Never publish, deploy, send emails or change live settings without the owner's explicit OK. Show a preview first.
- End each task with a short "تذكير" (reminder) list of pending professional steps.

## Workflow
- One branch per task (`<topic>/<short-name>`), then a Pull Request to `main`.
- Merge with **Rebase and merge**, then delete the branch.
- Topics and prefixes: `design`, `content`, `dev`, `deploy`, `outreach` (see `docs/WORKSTREAMS.md`).

## This repo
Static Arabic (RTL) portfolio: HTML, CSS, vanilla JS. No build step.
- Pages: `index.html`, `services.html`, `projects.html`, `about.html`, `contact.html`, `404.html`
- Contact links live in `config.js` (empty values are hidden). Still empty: email, WhatsApp, LinkedIn.
- SEO: `sitemap.xml`, `robots.txt`, canonical URLs assume GitHub Pages at `https://node-flow-io.github.io/portfolio/`.
- Plans: `docs/FREELANCE-ROADMAP.md`, `docs/FULLSTACK-ROADMAP.md`.
- Hosting and email: `docs/HOSTING-AND-EMAIL.md`. Profile texts: `docs/PROFILE-TEXTS.md`.
- No custom domain yet. The build sets absolute URLs from `SITE_URL`; internal links are relative.
- Contact form needs Cloudflare (Worker + Turnstile + Resend). Branch `dev/secure-contact-system` merges together with the move to Cloudflare.

## Related projects
- **secure-auth** (`Node-Flow-io/secure-auth`): Next.js 16 secure login. Live: https://secure-auth-rosy-phi.vercel.app/login

## Open items
- Deploy on Cloudflare Workers (see `docs/HOSTING-AND-EMAIL.md`) and submit the sitemap to Google Search Console.
- Professional email needs a domain; until then the email field stays empty.
- Fill `config.js` with real contact details.
