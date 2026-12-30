import { signOut } from "next-auth/react";
import type { QueryClient } from "@tanstack/react-query";
import { clearAccessToken } from "./access-token";
import { SIGNED_OUT_PARAM } from "./signed-out-param";

/**
 * Signs the user out and drops everything kept in memory.
 *
 * The proxy renews the session cookie on every request, so a page prefetch still in flight can
 * restore the cookie just after the sign-out clears it. Leaving the page cancels those requests, and
 * the login page then signs out again if a session is still there.
 */
export const endSession = async (queryClient: QueryClient) => {
  try {
    await signOut({ redirect: false });
  } catch {
    // Offline or the server failed: the login page tries again.
  }
  clearAccessToken();
  queryClient.clear();
  window.location.assign(`/login?${SIGNED_OUT_PARAM}=1`);
};
