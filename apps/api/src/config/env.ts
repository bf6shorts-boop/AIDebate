import { config } from "dotenv";
import { z } from "zod";

config({ path: process.env.ENV_FILE ?? "../../.env" });
config();

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  API_PORT: z.coerce.number().int().positive().default(4000),
  API_HOST: z.string().default("0.0.0.0"),
  APP_BASE_URL: z.string().url().default("http://localhost:4000"),
  WEB_BASE_URL: z.string().url().default("http://localhost:3000"),
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODEL_CLARIFIER: z.string().default("gemini-2.5-flash"),
  GEMINI_MODEL_DEBATE: z.string().default("gemini-2.5-flash"),
  GEMINI_MODEL_JUDGE: z.string().default("gemini-2.5-flash"),
});

export const env = envSchema.parse(process.env);
