# Portfolio — أحمد صبري

موقع شخصي لخدمات تصميم وبرمجة المواقع: سريع، متجاوب مع الموبايل، وجاهز لمحركات البحث.

**Live:** https://node-flow-io.github.io/portfolio/ *(بعد تفعيل GitHub Pages)*

## الصفحات

| الصفحة | الملف |
|---|---|
| الرئيسية | `index.html` |
| الخدمات | `services.html` |
| الأعمال | `projects.html` |
| من أنا | `about.html` |
| تواصل معي | `contact.html` |
| صفحة غير موجودة | `404.html` |

## الملفات المهمة

- `config.js`: بيانات التواصل (إيميل، واتساب، LinkedIn...). **غيّرها هنا مرة واحدة** وهتظهر في كل الصفحات.
- `style.css`: التصميم كله، والألوان متجمعة في أول الملف (`:root`).
- `script.js`: قائمة الموبايل، فورم التواصل، وروابط التواصل.
- `sitemap.xml` و `robots.txt`: عشان جوجل يلاقي كل الصفحات.
- `docs/`: خطط الشغل (`WORKSTREAMS.md`)، خطة الفريلانس (`FREELANCE-ROADMAP.md`)، وخطة التعلم Full Stack (`FULLSTACK-ROADMAP.md`).

## التشغيل محلياً

افتح `index.html` في المتصفح، أو:

```bash
python3 -m http.server 8000
# وبعدين افتح http://localhost:8000
```

## Tech

HTML5 · CSS3 (Grid, Flexbox, Media Queries) · Vanilla JavaScript — من غير أي مكتبات.

## Contact System

Secure contact form: `contact.html` + `contact-form.js` (browser) → `POST /api/contact` (Cloudflare Worker in `worker/`) → email via Resend.

### Security layers
| Layer | Where |
|---|---|
| Server validation with Zod (name 2–80, valid email, fixed categories, message 20–2000) | `worker/schema.ts` |
| Honeypot field (bots get a fake success, nothing is sent) | form + worker |
| Cloudflare Turnstile verified on the server | `worker/contact.ts` |
| Rate limiting: 3 requests / minute / IP (Cloudflare Rate Limiting binding, not in-memory) | `wrangler.jsonc` |
| Same-origin check, JSON only, 10 KB body limit, POST only | `worker/contact.ts` |
| Email header injection blocked (control chars stripped, fixed subject), HTML escaped | `worker/schema.ts`, `buildEmail` |
| Generic error messages, secrets only on the server, fail closed if config is missing | `worker/contact.ts` |

### Environment variables (Cloudflare → Worker → Settings → Variables and Secrets)
| Name | Type | Notes |
|---|---|---|
| `TURNSTILE_SECRET_KEY` | Secret | Turnstile widget secret key |
| `RESEND_API_KEY` | Secret | Resend API key |
| `CONTACT_TO_EMAIL` | Variable | Inbox that receives messages |
| `CONTACT_FROM_EMAIL` | Variable | Verified sender, e.g. `Portfolio <contact@your-domain>` |
| `ALLOWED_ORIGINS` | Variable (optional) | Extra allowed origins, comma separated |

The public Turnstile **site key** goes in `config.js` → `turnstileSiteKey`. While it is empty the form stays disabled and visitors see the WhatsApp button.

### Local development
```bash
npm install
cp .dev.vars.example .dev.vars   # Turnstile test keys, never commit .dev.vars
npm test                         # 18 server tests
npm run typecheck
npm run dev                      # http://localhost:8787
```

### Deploy (Cloudflare Workers, static assets + API)
Full steps, free subdomain and professional email: see `docs/HOSTING-AND-EMAIL.md`.

1. Cloudflare dashboard → Workers & Pages → Create → Import this GitHub repo.
2. Build command: `npm run build`, deploy command: `npx wrangler deploy`.
3. Add the variables above, create a Turnstile widget for your domain, verify your domain in Resend.
