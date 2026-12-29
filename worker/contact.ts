import { CATEGORIES, LIMITS, contactSchema, type ContactInput } from "./schema";

export interface Env {
  ASSETS: Fetcher;
  CONTACT_RATE_LIMITER?: RateLimit;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  ALLOWED_ORIGINS?: string; // comma-separated, e.g. "https://ahmedsabry.dev"
}

type FetchFn = typeof fetch;

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

// Generic, user-facing messages only. Never leak internals.
const MESSAGES = {
  ok: "تم إرسال رسالتك بنجاح. هرد عليك في أقرب وقت.",
  invalid: "البيانات المدخلة غير صحيحة. راجعها وحاول تاني.",
  tooMany: "طلبات كتير في وقت قصير. حاول تاني بعد دقيقة.",
  verify: "فشل التحقق من إنك مش روبوت. حدّث الصفحة وحاول تاني.",
  error: "حصلت مشكلة مؤقتة. حاول تاني بعد شوية أو تواصل معايا على واتساب.",
  forbidden: "الطلب مرفوض.",
  method: "الطريقة غير مسموحة.",
  type: "نوع المحتوى غير مدعوم.",
  size: "الرسالة كبيرة جداً.",
};

const json = (status: number, message: string, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify({ ok: status === 200, message }), {
    status,
    headers: { ...JSON_HEADERS, ...extra },
  });

function isAllowedOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  const allowed = new Set(
    (env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  );
  allowed.add(new URL(request.url).origin); // same-origin always allowed
  return allowed.has(origin);
}

async function readBody(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get("Content-Length") ?? "0");
  if (declared > LIMITS.bodyMaxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > LIMITS.bodyMaxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    all.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder().decode(all);
}

async function verifyTurnstile(token: string, ip: string, env: Env, fetchFn: FetchFn) {
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET_KEY ?? "");
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  const res = await fetchFn("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: form,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function buildEmail(input: ContactInput, now: Date) {
  const label = CATEGORIES[input.category];
  const time = now.toISOString();
  // Subject uses only a fixed label: no user text in headers.
  const subject = `رسالة جديدة من البورتفوليو: ${label}`;
  const text = [
    `الاسم: ${input.name}`,
    `الإيميل: ${input.email}`,
    `النوع: ${label}`,
    `الوقت (UTC): ${time}`,
    "",
    input.message,
  ].join("\n");
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px;color:#64748b;white-space:nowrap">${k}</td><td style="padding:6px 12px">${v}</td></tr>`;
  const html = `<div dir="rtl" style="font-family:Arial,sans-serif;color:#0f172a">
<h2 style="color:#0369a1">${escapeHtml(subject)}</h2>
<table style="border-collapse:collapse">
${row("الاسم", escapeHtml(input.name))}
${row("الإيميل", `<span dir="ltr">${escapeHtml(input.email)}</span>`)}
${row("النوع", escapeHtml(label))}
${row("الوقت (UTC)", `<span dir="ltr">${time}</span>`)}
</table>
<div style="margin-top:16px;padding:16px;background:#f1f5f9;border-radius:8px;white-space:pre-wrap">${escapeHtml(input.message)}</div>
</div>`;
  return { subject, text, html };
}

async function sendEmail(input: ContactInput, env: Env, fetchFn: FetchFn) {
  const { subject, text, html } = buildEmail(input, new Date());
  const res = await fetchFn("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL,
      to: [env.CONTACT_TO_EMAIL],
      reply_to: input.email, // validated, single line
      subject,
      text,
      html,
    }),
  });
  return res.ok;
}

export async function handleContact(request: Request, env: Env, fetchFn: FetchFn = fetch) {
  if (request.method !== "POST") return json(405, MESSAGES.method, { Allow: "POST" });

  if (!isAllowedOrigin(request, env)) return json(403, MESSAGES.forbidden);

  const contentType = request.headers.get("Content-Type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) return json(415, MESSAGES.type);

  // Missing secrets = misconfiguration: fail closed, generic message.
  if (!env.CONTACT_RATE_LIMITER || !env.TURNSTILE_SECRET_KEY || !env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
    console.error("contact: missing configuration");
    return json(500, MESSAGES.error);
  }

  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const { success: allowed } = await env.CONTACT_RATE_LIMITER.limit({ key: `contact:${ip}` });
  if (!allowed) return json(429, MESSAGES.tooMany, { "Retry-After": "60" });

  const raw = await readBody(request);
  if (raw === null) return json(413, MESSAGES.size);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, MESSAGES.invalid);
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return json(400, MESSAGES.invalid);
  const input = parsed.data;

  // Honeypot filled → pretend success so bots learn nothing.
  if (input.website) return json(200, MESSAGES.ok);

  try {
    if (!(await verifyTurnstile(input.turnstileToken, ip, env, fetchFn))) {
      return json(403, MESSAGES.verify);
    }
    if (!(await sendEmail(input, env, fetchFn))) {
      console.error("contact: email provider rejected the message");
      return json(502, MESSAGES.error);
    }
  } catch (err) {
    console.error("contact: unexpected error", err instanceof Error ? err.name : "unknown");
    return json(500, MESSAGES.error);
  }

  return json(200, MESSAGES.ok);
}
