import { z } from "zod";

export const CATEGORIES = {
  "website-project": "مشروع موقع جديد",
  "security-audit": "مراجعة / تدقيق أمني",
  "job-consulting": "فرصة عمل / استشارة",
  collaboration: "تعاون تقني",
  general: "استفسار عام",
} as const;

export type Category = keyof typeof CATEGORIES;

export const LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 254,
  messageMin: 20,
  messageMax: 2000,
  bodyMaxBytes: 10_000,
} as const;

// Strip control characters (incl. CR/LF → blocks email header injection).
const singleLine = (s: string) => s.replace(/[\u0000-\u001F\u007F]+/g, " ").replace(/\s+/g, " ").trim();
// Keep newlines in the message body, drop other control chars.
const multiLine = (s: string) =>
  s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim();

export const contactSchema = z.object({
  name: z
    .string()
    .transform(singleLine)
    .pipe(z.string().min(LIMITS.nameMin).max(LIMITS.nameMax)),
  email: z
    .string()
    .transform((s) => singleLine(s).toLowerCase())
    .pipe(z.email().max(LIMITS.emailMax)),
  category: z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]]),
  message: z
    .string()
    .transform(multiLine)
    .pipe(z.string().min(LIMITS.messageMin).max(LIMITS.messageMax)),
  website: z.string().max(200).optional().default(""), // honeypot
  turnstileToken: z.string().min(1).max(2048),
});

export type ContactInput = z.infer<typeof contactSchema>;
