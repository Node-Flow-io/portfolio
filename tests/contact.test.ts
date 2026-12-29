import { test } from "node:test";
import assert from "node:assert/strict";
import { handleContact, buildEmail, type Env } from "../worker/contact";

const ORIGIN = "https://portfolio.example";
const valid = {
  name: "Mona Ali",
  email: "Mona@Example.com",
  category: "website-project",
  message: "Hello, I need a landing page for my clinic next month.",
  website: "",
  turnstileToken: "token-ok",
};

function makeEnv(limitOk = true): Env & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    ASSETS: {} as Fetcher,
    CONTACT_RATE_LIMITER: { limit: async () => ({ success: limitOk }) } as RateLimit,
    TURNSTILE_SECRET_KEY: "secret",
    RESEND_API_KEY: "re_test",
    CONTACT_TO_EMAIL: "owner@example.com",
    CONTACT_FROM_EMAIL: "Portfolio <onboarding@resend.dev>",
  };
}

type Captured = { url: string; body: any }[];
function makeFetch({ turnstile = true, resend = true } = {}) {
  const captured: Captured = [];
  const fn = (async (url: string, init: RequestInit) => {
    if (url.includes("turnstile")) {
      captured.push({ url, body: null });
      return new Response(JSON.stringify({ success: turnstile }), { status: 200 });
    }
    captured.push({ url, body: JSON.parse(String(init.body)) });
    return new Response("{}", { status: resend ? 200 : 500 });
  }) as unknown as typeof fetch;
  return { fn, captured };
}

const req = (body: unknown, init: { method?: string; origin?: string | null; type?: string; raw?: string } = {}) => {
  const headers: Record<string, string> = { "Content-Type": init.type ?? "application/json", "CF-Connecting-IP": "1.2.3.4" };
  if (init.origin !== null) headers.Origin = init.origin ?? ORIGIN;
  const method = init.method ?? "POST";
  return new Request(`${ORIGIN}/api/contact`, {
    method,
    headers,
    body: method === "GET" ? undefined : (init.raw ?? JSON.stringify(body)),
  });
};

const call = async (r: Request, env = makeEnv(), f = makeFetch()) => {
  const res = await handleContact(r, env, f.fn);
  return { status: res.status, data: (await res.json()) as { ok: boolean; message: string }, captured: f.captured, res };
};

test("success: valid message is verified and emailed", async () => {
  const { status, data, captured } = await call(req(valid));
  assert.equal(status, 200);
  assert.equal(data.ok, true);
  assert.equal(captured.length, 2);
  const email = captured[1].body;
  assert.equal(email.reply_to, "mona@example.com");
  assert.deepEqual(email.to, ["owner@example.com"]);
  assert.match(email.text, /Mona Ali/);
});

test("empty fields are rejected", async () => {
  const { status } = await call(req({ ...valid, name: "", message: "" }));
  assert.equal(status, 400);
});

test("invalid email is rejected", async () => {
  assert.equal((await call(req({ ...valid, email: "not-an-email" }))).status, 400);
});

test("invalid category is rejected", async () => {
  assert.equal((await call(req({ ...valid, category: "hacking" }))).status, 400);
});

test("short message is rejected", async () => {
  assert.equal((await call(req({ ...valid, message: "hi" }))).status, 400);
});

test("message over the max length is rejected", async () => {
  assert.equal((await call(req({ ...valid, message: "a".repeat(2001) }))).status, 400);
});

test("honeypot: fake success, nothing sent", async () => {
  const { status, captured } = await call(req({ ...valid, website: "http://spam.example" }));
  assert.equal(status, 200);
  assert.equal(captured.length, 0);
});

test("rate limit: 429 with Retry-After", async () => {
  const { status, res } = await call(req(valid), makeEnv(false));
  assert.equal(status, 429);
  assert.equal(res.headers.get("Retry-After"), "60");
});

test("turnstile failure is rejected and no email is sent", async () => {
  const f = makeFetch({ turnstile: false });
  const { status, captured } = await call(req(valid), makeEnv(), f);
  assert.equal(status, 403);
  assert.equal(captured.length, 1);
});

test("email provider failure gives a generic error", async () => {
  const { status, data } = await call(req(valid), makeEnv(), makeFetch({ resend: false }));
  assert.equal(status, 502);
  assert.doesNotMatch(data.message, /resend|api|500/i);
});

test("wrong HTTP method is rejected", async () => {
  const { status, res } = await call(req(null, { method: "GET" }));
  assert.equal(status, 405);
  assert.equal(res.headers.get("Allow"), "POST");
});

test("cross-origin request is rejected", async () => {
  assert.equal((await call(req(valid, { origin: "https://evil.example" }))).status, 403);
  assert.equal((await call(req(valid, { origin: null }))).status, 403);
});

test("wrong content type is rejected", async () => {
  assert.equal((await call(req(valid, { type: "text/plain" }))).status, 415);
});

test("oversized body is rejected", async () => {
  const big = JSON.stringify({ ...valid, message: "a".repeat(20_000) });
  assert.equal((await call(req(null, { raw: big }))).status, 413);
});

test("malformed JSON is rejected", async () => {
  assert.equal((await call(req(null, { raw: "{bad json" }))).status, 400);
});

test("missing configuration fails closed", async () => {
  const env = makeEnv();
  delete env.RESEND_API_KEY;
  assert.equal((await call(req(valid), env)).status, 500);
});

test("header injection: CR/LF removed from name and email", async () => {
  const f = makeFetch();
  await call(req({ ...valid, name: "Mona\r\nBcc: victim@example.com" }), makeEnv(), f);
  const email = f.captured[1].body;
  assert.doesNotMatch(email.text.split("\n")[0], /\r|Bcc:.*\n/);
  assert.equal(email.subject.includes("Mona"), false); // no user text in subject
  const bad = await call(req({ ...valid, email: "a@b.com\r\nBcc: x@y.com" }));
  assert.equal(bad.status, 400);
});

test("HTML in the message is escaped in the email", () => {
  const { html } = buildEmail({ ...valid, category: "general", message: "<script>alert(1)</script> hello there friend" } as any, new Date(0));
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
});
