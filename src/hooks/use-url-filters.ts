import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Reads and writes the page's filters in the URL.
 *
 * `shallow` changes the URL without asking the Next server for the page again. Use it when the
 * page loads its data in the browser (TanStack Query). Pages that still read `searchParams` on
 * the server need the default.
 */
export const useUrlFilters = (shallow = false) => {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const setFilters = useCallback(
    (params: URLSearchParams) => {
      const url = `${pathname}?${params.toString()}`;
      if (shallow) window.history.pushState(null, "", url);
      else router.push(url);
    },
    [pathname, router, shallow],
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
