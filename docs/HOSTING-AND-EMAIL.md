# Hosting and professional email

## Current state (no custom domain yet)
| Project | Host | URL |
|---|---|---|
| Portfolio | Cloudflare Workers (planned, free, commercial use allowed) | `https://portfolio.<your-subdomain>.workers.dev` |
| Portfolio (fallback) | GitHub Pages (not enabled yet, contact form will not work there) | `https://node-flow-io.github.io/portfolio/` |
| secure-auth | Vercel Hobby | `https://secure-auth-rosy-phi.vercel.app` |

Internal links are relative, so the site works on any host. Only `canonical`, `og:url`,
`sitemap.xml` and `robots.txt` need the full address, and the build sets them from `SITE_URL`.

## Deploy the portfolio on Cloudflare (owner does this, no domain needed)
1. Create a free Cloudflare account and choose your `workers.dev` subdomain.
2. Workers & Pages → Create → Import a repository → `Node-Flow-io/portfolio`.
3. Build command: `npm run build` · Deploy command: `npx wrangler deploy`.
4. Build variable: `SITE_URL=https://portfolio.<your-subdomain>.workers.dev/`
5. Turnstile → Add widget → hostname `portfolio.<your-subdomain>.workers.dev`
   → put the **site key** in `config.js`, the **secret key** as secret `TURNSTILE_SECRET_KEY`.
6. Add the other variables from README → Contact System.
7. After it is live: submit `sitemap.xml` in Google Search Console.

## Professional email with Cloudflare Email Routing (needs a domain you own)
Email Routing does **not** work on `workers.dev`, `github.io` or `vercel.app`. You need your own
domain (about 10–15 USD/year, e.g. `ahmedsabry.dev`). Until then, use your Gmail.

1. Add the domain to Cloudflare (buy it there or move its nameservers to Cloudflare).
2. Domain → Email → Email Routing → Get started.
3. Destination address: your personal Gmail → open the verification email and confirm.
4. Routing rule: `contact@your-domain` → your Gmail. Cloudflare adds the MX/SPF records automatically.
5. Send a test from another account and check it arrives (check Spam the first time).

### Replying from the professional address
Email Routing only receives. To send as `contact@your-domain`:
1. Resend → Domains → add your domain → add the DNS records it shows in Cloudflare → wait for "Verified".
2. Resend → API Keys → create a key with "Sending access" only.
3. Gmail → Settings → Accounts → "Send mail as" → add `contact@your-domain`
   → SMTP server `smtp.resend.com`, port 465, username `resend`, password = the API key.
4. The same domain lets the contact form send from `CONTACT_FROM_EMAIL=Portfolio <contact@your-domain>`.

Never paste API keys in chat, code or screenshots. Store them only in Cloudflare/Resend/Gmail.
