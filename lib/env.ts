/**
 * lib/env.ts
 * Zod-validated environment variables with startup crash on missing critical vars.
 * Import this at the top of lib/db.ts, lib/auth.ts, and API routes.
 */
import { z } from "zod";

const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // Auth
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),

  // AI
  GEMINI_API_KEY: z.string().optional(),

  // Fitness APIs
  WORKOUTX_API_KEY: z.string().optional(),

  // App
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),

  // Auth bypass (dev only)
  BYPASS_AUTH: z.string().optional(),

  // Web push
  VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),

  // Payments
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
});

type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const missing = result.error.issues
      .filter(i => i.message.includes("required") || i.message.includes("must"))
      .map(i => `  ? ${i.path.join(".")}: ${i.message}`)
      .join("\n");

    if (missing) {
      console.error("\n?? LIFEIFY STARTUP FAILURE — Missing required environment variables:\n" + missing + "\n");
      if (process.env.NODE_ENV === "production") {
        process.exit(1);
      }
    }
    // Return partial in dev mode (allow startup with warnings)
    return result.error.issues.reduce(
      (acc, _) => acc,
      process.env as unknown as Env
    );
  }

  return result.data;
}

// Validate once at module load
export const env = validateEnv();

// Convenience exports
export const isDev = env.NODE_ENV === "development";
export const isProd = env.NODE_ENV === "production";
export const hasGemini = !!env.GEMINI_API_KEY;
export const hasWorkoutX = !!env.WORKOUTX_API_KEY;
