"use client";
import { ReactNode, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ApiError } from "@/lib/api-error";
import { clearAccessToken, getAccessToken } from "@/lib/access-token";
import { endSession } from "@/lib/end-session";

const createQueryClient = () => {
  let checkingSession = false;

  // The API token expires after a day, while the NextAuth session lasts longer.
  const handleError = async (error: unknown) => {
    if (typeof window === "undefined") return;
    if (!(error instanceof ApiError) || error.status !== 401 || checkingSession) return;
    checkingSession = true;
    try {
      const rejected = await getAccessToken();
      clearAccessToken();
      const current = await getAccessToken();
      if (current && current !== rejected) {
        // Signed in again in another tab: carry on with the new token.
        await client.invalidateQueries();
        return;
      }
      await endSession(client);
    } finally {
      checkingSession = false;
    }
  };

  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // While rendering on the server there's no token here, so the browser makes the retry.
        retry: (failures, error) =>
          typeof window !== "undefined" && failures < 1 && !(error instanceof ApiError && error.isClientError),
        // An error that isn't an ApiError is a failed server prefetch (see queries/prefetch.tsx): retry at once.
        retryDelay: (_, error) => (error instanceof ApiError ? 1000 : 0),
        // Fail right away when offline instead of waiting silently.
        networkMode: "always",
      },
      mutations: {
        // Never retried or queued offline: that could save an invoice twice or much later.
        retry: false,
        networkMode: "always",
      },
    },
  });

  return client;
};

/** Drops the previous user's token and data when the signed-in user changes (e.g. in another tab). */
const useResetOnUserChange = (client: QueryClient) => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const userId = session?.user?._id;
  const previous = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (status === "loading" || !userId) return;
    if (previous.current && previous.current !== userId) {
      clearAccessToken();
      client.resetQueries();
      router.refresh();
    }
    previous.current = userId;
  }, [client, router, status, userId]);
};

export const QueryProvider = ({ children }: { children: ReactNode }) => {
  const [client] = useState(createQueryClient);
  useResetOnUserChange(client);

  return (
    <QueryClientProvider client={client}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};
