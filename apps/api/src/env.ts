import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  AUTH_SECRET: z.string().min(1),
  DATABASE_URL: z.string().min(1),
  DISCORD_CLIENT_ID: z.string().min(1),
  DISCORD_CLIENT_SECRET: z.string().min(1),
  DISCORD_REDIRECT_URI: z.string().url().min(1),
  DISCORD_TOKEN: z.string().min(1),
  DISCORD_WEBHOOK_URL: z.string().url().optional(),
  OPENAI_API_KEY: z.string().min(1).optional(),
  PORT: z.coerce.number().int().positive().default(4784),
  REDIS_URL: z.string().optional(),
  WEB_ORIGIN: z.string().url().default("http://localhost:4783")
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((i) => `${i.path.join(".")}: ${i.message}`)
    .join("; ");
  throw new Error(`[API] Invalid environment variables: ${details}`);
}

export const env = parsed.data;
