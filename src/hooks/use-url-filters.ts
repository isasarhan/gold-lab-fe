import { useCallback } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Reads and writes the page's filters in the URL. The page loads its data in the browser, so changing
 * the URL doesn't ask the Next server for the page again.
 */
export const useUrlFilters = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setFilters = useCallback(
    (params: URLSearchParams) => {
      window.history.pushState(null, "", `${pathname}?${params.toString()}`);
    },
    [pathname],
  );

  /** Changes one filter and keeps the others. */
  const setFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams?.toString());
      params.set(key, value);
      setFilters(params);
    },
    [searchParams, setFilters],
  );

  return { searchParams, setFilters, setFilter };
};
