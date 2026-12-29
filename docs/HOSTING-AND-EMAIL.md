# Hosting and professional email

## Current state
Domain `aivorai.tech` is owned (Hostinger) and its DNS is already on Cloudflare.
Portfolio target: `https://work.aivorai.tech` (Workers custom domain). Free `workers.dev` URL works too.

| Project | Host | URL |
|---|---|---|
| Portfolio | Cloudflare Workers (planned, free, commercial use allowed) | `https://portfolio.<your-subdomain>.workers.dev` |
| Portfolio (fallback) | GitHub Pages (not enabled yet, contact form will not work there) | `https://node-flow-io.github.io/portfolio/` |
| secure-auth | Vercel Hobby | `https://secure-auth-rosy-phi.vercel.app` |

Internal links are relative, so the site works on any host. Only `canonical`, `og:url`,
`sitemap.xml` and `robots.txt` need the full address, and the build sets them from `SITE_URL`.

## Deploy the portfolio on Cloudflare (owner does this)
1. Create a free Cloudflare account and choose your `workers.dev` subdomain.
2. Workers & Pages → Create → Import a repository → `Node-Flow-io/portfolio`.
3. Build command: `npm run build` · Deploy command: `npx wrangler deploy`.
4. Build variable: `SITE_URL=https://work.aivorai.tech/`, then Worker → Settings → Domains & Routes → Add custom domain `work.aivorai.tech`
5. Turnstile → Add widget → hostname `work.aivorai.tech`
   → put the **site key** in `config.js`, the **secret key** as secret `TURNSTILE_SECRET_KEY`.
6. Add the other variables from README → Contact System.
7. After it is live: submit `sitemap.xml` in Google Search Console.

## Professional email: two free options (undecided)
- **Option A: Hostinger free business email** on `@aivorai.tech` (offered on the Hostinger domain page, not activated).
  Activate it in Hostinger, then copy the MX and SPF (TXT) records Hostinger shows into Cloudflare DNS (DNS is on Cloudflare).
  Gives a real mailbox: send and receive from Hostinger webmail or Gmail/Outlook.
- **Option B: Cloudflare Email Routing** (below): forwards to your Gmail; sending needs Resend SMTP.
- Use one option only: both set MX records and would conflict.

### Option B: Cloudflare Email Routing
Email Routing does **not** work on `workers.dev`, `github.io` or `vercel.app`, but `aivorai.tech` is already
on Cloudflare, so it works there. Before enabling, check existing MX records in Cloudflare DNS.

1. Cloudflare → `aivorai.tech`.
2. Domain → Email → Email Routing → Get started.
3. Destination address: your personal Gmail → open the verification email and confirm.
4. Routing rule: `contact@aivorai.tech` → your Gmail. Cloudflare adds the MX/SPF records automatically.
5. Send a test from another account and check it arrives (check Spam the first time).

### Replying from the professional address
Email Routing only receives. To send as `contact@your-domain`:
1. Resend → Domains → add your domain → add the DNS records it shows in Cloudflare → wait for "Verified".
2. Resend → API Keys → create a key with "Sending access" only.
3. Gmail → Settings → Accounts → "Send mail as" → add `contact@your-domain`
   → SMTP server `smtp.resend.com`, port 465, username `resend`, password = the API key.
4. The same domain lets the contact form send from `CONTACT_FROM_EMAIL=Portfolio <contact@your-domain>`.

Never paste API keys in chat, code or screenshots. Store them only in Cloudflare/Resend/Gmail.
