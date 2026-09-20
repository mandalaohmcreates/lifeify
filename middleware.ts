import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth/middleware";

const PROTECTED_PREFIXES = ["/app", "/settings", "/admin", "/api/records-file"];
const AUTH_PAGES = ["/login", "/signup"];

// Simple in-memory rate limiter for AI routes (per IP, tokens per minute)
const aiRateLimitMap = new Map<string, { count: number; resetAt: number }>();
const AI_RATE_LIMIT = 30; // requests per minute
const AI_ROUTE_PREFIX = "/api/ai/";

function checkAIRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = aiRateLimitMap.get(ip) || { count: 0, resetAt: now + 60_000 };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + 60_000;
  }
  bucket.count++;
  aiRateLimitMap.set(ip, bucket);
  return bucket.count <= AI_RATE_LIMIT;
}

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // ── Security Headers ──
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(self), microphone=(), geolocation=()");
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https://raw.githubusercontent.com https://images.unsplash.com https://*.exercisedb.io",
      "media-src 'self' blob:",
      "connect-src 'self' https://generativelanguage.googleapis.com https://api.workoutx.co",
      "font-src 'self' https://fonts.gstatic.com",
      "frame-ancestors 'none'",
    ].join("; ")
  );
  if (process.env.NODE_ENV === "production") {
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }

  // ── AI Route Rate Limiting ──
  if (pathname.startsWith(AI_ROUTE_PREFIX)) {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    if (!checkAIRateLimit(ip)) {
      return new NextResponse(
        JSON.stringify({ error: "Too many requests. Please wait a moment." }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": "60",
          },
        }
      );
    }
    return response;
  }

  // Allow bypass in development/demo mode via environment variable
  if (process.env.BYPASS_AUTH === "true") {
    return response;
  }

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthPage = AUTH_PAGES.some((p) => pathname.startsWith(p));

  if (isProtected) {
    const session = await getSessionFromRequest(req);
    if (!session) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (isAuthPage) {
    const session = await getSessionFromRequest(req);
    if (session) {
      return NextResponse.redirect(new URL("/app/dashboard", req.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/app/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/login",
    "/signup",
    "/api/records-file/:path*",
    "/api/ai/:path*",
  ],
};
