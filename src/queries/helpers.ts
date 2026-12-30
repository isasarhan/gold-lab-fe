"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { QueryRoot, queryRoots } from "./keys";

/** Returns a function to call after a save: refreshes everything that save may have changed. */
export const useRefreshAfterSave = (areas: QueryRoot[]) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const key = areas.join();

  return useCallback(() => {
    for (const area of key.split(",") as QueryRoot[]) {
      // Not awaited: the save is done, so the form shouldn't wait for (or fail with) the refetch.
      void queryClient.invalidateQueries({ queryKey: queryRoots[area] });
    }
    // Areas not moved to TanStack Query yet are rendered by the Next server.
    // Remove this once every area has moved.
    router.refresh();
  }, [key, queryClient, router]);
};

/**
 * Data for an edit form: always fetched when the form opens, then left alone, so a refresh can
 * never replace what the user is typing. The "edit" prefix keeps it out of `useRefreshAfterSave`.
 */
export const editFormOptions = <T>(key: readonly unknown[], queryFn: () => Promise<T>) =>
  queryOptions({
    queryKey: ["edit", ...key],
    queryFn,
    staleTime: Infinity,
    gcTime: 0,
  });
