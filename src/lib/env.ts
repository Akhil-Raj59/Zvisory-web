/**
 * Environment configuration helper.
 * Provides safe defaults for local development.
 */

const serverApiUrl = process.env.EXPRESS_API_URL?.replace(/\/+$/, "");

// Browser code cannot read EXPRESS_API_URL (it is not a NEXT_PUBLIC_ variable),
// so it previously fell back to http://localhost:5000 in production. Use a
// public variable in the browser; in production fall back to the deployed
// backend so the site works even if that variable is not set in Vercel.
const PRODUCTION_API_URL = "https://zvisoryserver.vercel.app";

export const env = {
  EXPRESS_API_URL: serverApiUrl || "http://localhost:5000",
  NEXT_PUBLIC_EXPRESS_API_URL:
    process.env.NEXT_PUBLIC_EXPRESS_API_URL?.replace(/\/+$/, "") ||
    serverApiUrl ||
    (process.env.NODE_ENV === "production" ? PRODUCTION_API_URL : "http://localhost:5000"),
  NEXT_PUBLIC_SITE_URL:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "http://localhost:3000",
  NODE_ENV: process.env.NODE_ENV || "development",
  IS_PROD: process.env.NODE_ENV === "production",
  // JWT expiry matching server (7 days in seconds)
  AUTH_COOKIE_MAX_AGE: 7 * 24 * 60 * 60,
  AUTH_COOKIE_NAME: "auth_token",
} as const;
