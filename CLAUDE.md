# Portfolio (work.aivorai.tech)

Ahmed Sabry's personal portfolio: services, projects, about and a secure contact form.
Arabic RTL, static pages plus a small Cloudflare Worker for the contact API.
Target address: https://work.aivorai.tech (Cloudflare Workers custom domain). Brand: Aivorai.

## Stack
- Pages: plain HTML, CSS and vanilla JS. No framework.
- `worker/`: TypeScript Cloudflare Worker: serves `dist/` as static assets and handles `POST /api/contact`.
- Contact form: Zod validation, honeypot, Cloudflare Turnstile, rate limit 3/min/IP, email sent through Resend.
- Tests: `node:test` with tsx. Type check: TypeScript.

## Folder map
```
index.html services.html projects.html about.html contact.html 404.html
style.css        all styles, colors in :root at the top
script.js        mobile menu and shared behaviour
config.js        contact links and the public Turnstile site key (empty value = hidden)
contact-form.js  the form in the browser
worker/          index.ts (routing), contact.ts (API + Turnstile), schema.ts (Zod + email builder)
scripts/build.mjs  copies the public files into dist/ and sets absolute URLs from SITE_URL
tests/contact.test.ts
wrangler.jsonc   Worker config (assets, rate limiter)
docs/            roadmaps, profile texts, hosting and email notes, workstreams
AGENTS.md        older notes for other AI tools
```

## Commands
```bash
npm install
cp .dev.vars.example .dev.vars          # test keys only, never commit .dev.vars
npm test                                # server tests
npm run typecheck
npm run dev                             # build + local server
SITE_URL=https://work.aivorai.tech/ npm run build
```
Run `npm test` and `npm run typecheck` before saying a change is done.

## Rules for this repo
- New public files must be added to `PUBLIC_FILES` in `scripts/build.mjs`, or they won't be deployed.
- Internal links stay relative. Absolute URLs (canonical, og:url, sitemap, robots) come from `SITE_URL` at build time.
- Secrets (`TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`) live only in Cloudflare Worker settings and local `.dev.vars`.
- Keep the contact form failing closed: if config is missing, show the WhatsApp button, never send unchecked input.
- Only show real work. Label sample or concept work as such. Client work only with the client's OK.
- When a change touches the security of the contact API, add or update a test in `tests/contact.test.ts`.

## Live things: ask me first
Deploying, Cloudflare settings, DNS records on aivorai.tech, Turnstile, Resend, email routing for contact@aivorai.tech.
Never change existing DNS records or the services site (services.aivorai.tech). List the change and wait for my OK.

## Git
Branch `<topic>/<short-name>` (design, content, dev, deploy, outreach), commits `<topic>: description`.
Commit as Ahmed Sabry with no AI attribution lines. PR to main, Rebase and merge, keep the branch.
I push and merge from my own browser unless I say otherwise.
