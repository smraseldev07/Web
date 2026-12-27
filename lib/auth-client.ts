import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Better Auth runs on the Express server (app/, port 8000), not on a Next.js
// API route. NEXT_PUBLIC_API_URL is that server's base URL.
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

/** Better Auth's client throws (instead of returning `{ error }`) when the
 *  fetch itself fails — e.g. the Express server on NEXT_PUBLIC_API_URL is
 *  not running. Translate that into an actionable message for the UI. */
export function describeAuthNetworkError(error: unknown): string | null {
  const isNetworkFailure =
    error instanceof TypeError ||
    (error instanceof Error && /failed to fetch|networkerror|load failed/i.test(error.message));
  if (!isNetworkFailure) return null;
  return `Could not reach the server at ${API_URL}. Make sure the backend (app/ on port 8000) is running, then try again. You have not been signed out.`;
}

export const authClient = createAuthClient({
  baseURL: API_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});

export type AppUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  sellerStatus?: string | null;
  premium?: boolean;
  [key: string]: unknown;
};
