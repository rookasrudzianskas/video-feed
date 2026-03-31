import { z } from "zod";

const envSchema = z.object({
  APP_BASE_URL: z.string().url().default("http://localhost:3000"),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.string().url().default("http://localhost:3000"),
  ADMIN_EMAIL_ALLOWLIST: z.string().default("admin@example.com"),
  ADMIN_DEMO_PASSWORD: z.string().min(1),
});

export const env = envSchema.parse({
  APP_BASE_URL: process.env.APP_BASE_URL,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  ADMIN_EMAIL_ALLOWLIST: process.env.ADMIN_EMAIL_ALLOWLIST,
  ADMIN_DEMO_PASSWORD: process.env.ADMIN_DEMO_PASSWORD,
});
