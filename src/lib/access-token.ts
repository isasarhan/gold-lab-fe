import { getSession } from "next-auth/react";

// The API token, kept in memory so each request doesn't call /api/auth/session first.
let cached: string | null = null;
let pending: Promise<string | null> | null = null;

export const getAccessToken = async (): Promise<string | null> => {
  if (cached) return cached;

  if (!pending) {
    // No broadcast: it makes every tab re-read the session, and a read that ends after a sign-out
    // restores the session cookie.
    const request: Promise<string | null> = getSession({ broadcast: false })
      .then((session) => {
        const token = session?.accessToken ?? null;
        // Never remember a missing token, and never on the server (it's shared between users there).
        // A request that was cleared meanwhile may belong to the previous user, so it isn't kept.
        if (token && typeof window !== "undefined" && pending === request) cached = token;
        return token;
      })
      .finally(() => {
        if (pending === request) pending = null;
      });
    pending = request;
  }
  return pending;
};

export const clearAccessToken = () => {
  cached = null;
  pending = null;
};
