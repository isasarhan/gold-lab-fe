import { useCallback } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** The URL as it is right now: `useSearchParams` can be one render behind. */
const currentParams = () => new URLSearchParams(window.location.search);

/**
 * Reads and writes the page's filters in the URL. The page loads its data in the browser, so changing
 * the URL doesn't ask the Next server for the page again.
 */
export const useUrlFilters = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /** Replaces everything in the URL. */
  const setFilters = useCallback(
    (params: URLSearchParams) => {
      window.history.pushState(null, "", `${pathname}?${params.toString()}`);
    },
    [pathname],
  );

  /** Changes one filter and keeps the others. */
  const setFilter = useCallback(
    (key: string, value: string) => {
      const params = currentParams();
      params.set(key, value);
      setFilters(params);
    },
    [setFilters],
  );

  /** Replaces a list's filters, keeps its search and goes back to the first page. */
  const applyFilters = useCallback(
    (filters: URLSearchParams) => {
      const params = new URLSearchParams(filters);
      const query = currentParams().get("query");
      if (query) params.set("query", query);
      setFilters(params);
    },
    [setFilters],
  );

  /** Removes some filters and goes back to the first page. */
  const removeFilters = useCallback(
    (keys: string[]) => {
      const params = currentParams();
      for (const key of [...keys, "page"]) params.delete(key);
      setFilters(params);
    },
    [setFilters],
  );

  /** Changes a list's search. Replaces the history entry, so Back doesn't go through every letter. */
  const setSearch = useCallback(
    (query: string) => {
      const params = currentParams();
      if (query) params.set("query", query);
      else params.delete("query");
      params.delete("page");
      window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
    },
    [pathname],
  );

  return { searchParams, setFilters, setFilter, applyFilters, removeFilters, setSearch };
};
