# Project notes for AI coding agents

Read this first. It is the memory of this project between sessions.

## Owner and conventions
- Owner: **Ahmed Sabry**. Author every commit as `Ahmed Sabry <ahmedashryx@gmail.com>`.
- Never add AI names or attribution lines (no Co-Authored-By, no "Generated with…") to commits, PRs, branches or files.
- Talk to the owner in clear Egyptian Arabic; keep code, commits and PRs in English.
- Never publish, deploy, send emails or change live settings without the owner's explicit OK. Show a preview first.
- End each task with a short "تذكير" (reminder) list of pending professional steps.

## Workflow
- Pushing, opening PRs and merging on GitHub is done by the owner from his own Chrome. Sessions prepare local commits and say what is ready; they do not push.
- One branch per task (`<topic>/<short-name>`), then a Pull Request to `main`.
- Merge with **Rebase and merge**, then delete the branch.
- Topics and prefixes: `design`, `content`, `dev`, `deploy`, `outreach` (see `docs/WORKSTREAMS.md`).

## This repo
Static Arabic (RTL) portfolio: HTML, CSS, vanilla JS. No build step.
- Pages: `index.html`, `services.html`, `projects.html`, `about.html`, `contact.html`, `404.html`
- Contact links live in `config.js` (empty values are hidden). Still empty: email, Mostaql, Upwork.
- SEO: `sitemap.xml`, `robots.txt`, canonical URLs assume GitHub Pages at `https://node-flow-io.github.io/portfolio/`.
- Plans: `docs/FREELANCE-ROADMAP.md`, `docs/FULLSTACK-ROADMAP.md`.
- Hosting and email: `docs/HOSTING-AND-EMAIL.md`. Profile texts: `docs/PROFILE-TEXTS.md`.
- Domain (checked in Hostinger, 2026-12-29): owner has `aivorai.tech`, registered at Hostinger, expires 2027-04-19,
  auto-renew on at $63.99/yr (invoice due 2027-03-23). `aivorai.com` is taken. Brand: Aivorai.
  Nameservers point to **Cloudflare**: all DNS lives in the owner's Cloudflare account, where `aivorai.tech` is already
  added (his services site runs there on Cloudflare Pages). Chosen portfolio address: `https://work.aivorai.tech`
  (a separate record; does not touch the services site or any email records).
  `contact@aivorai.tech` is not a working mailbox yet. Two options, undecided:
  (a) free Hostinger business email offered on the domain page (not activated; its MX/SPF records must be added in Cloudflare DNS),
  (b) Cloudflare Email Routing to the owner's Gmail.
  Renewal decision (keep at Hostinger vs transfer to Cloudflare Registrar) is pending, before 2027-03-23.
  Never change existing DNS records or the services site without listing them and getting the owner's OK.
- The build sets absolute URLs from `SITE_URL`; internal links are relative.
- Contact form needs Cloudflare (Worker + Turnstile + Resend). Branch `dev/secure-contact-system` merges together with the move to Cloudflare.

## Related projects
- **secure-auth** (`Node-Flow-io/secure-auth`): Next.js 16 secure login. Live: https://secure-auth-rosy-phi.vercel.app/login

## Open items
- Deploy on Cloudflare Workers (see `docs/HOSTING-AND-EMAIL.md`) and submit the sitemap to Google Search Console.
- Choose Hostinger free email or Cloudflare Email Routing for `contact@aivorai.tech`, set it up, test it, then set `email` in `config.js` (CV email is also waiting for it).
- Deploy the portfolio on `work.aivorai.tech` (Workers custom domain) with `SITE_URL=https://work.aivorai.tech/`.
- Decide the domain renewal before 2027-03-23.
- Fill `config.js` with real contact details.
