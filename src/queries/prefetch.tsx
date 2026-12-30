import "server-only";
import { FC, ReactNode } from "react";
import {
  defaultShouldDehydrateQuery,
  dehydrate,
  FetchQueryOptions,
  QueryClient,
} from "@tanstack/react-query";
import type { AxiosInstance } from "axios";
import axoisServer from "@/lib/axios-server";
import PrefetchBoundary from "./prefetch-boundary";

export interface PrefetchProps {
  /**
   * The queries the page's module will ask for, built with the same `...Options` functions so the keys
   * match. Pass `http` on to them: on the server they need the server's axios instance.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  queries: (http: AxiosInstance) => FetchQueryOptions<any, any, any, any>[];
  children: ReactNode;
}

/**
 * Starts a page's queries on the server and streams the results to the browser.
 *
 * Nothing is awaited: the page and its skeletons are sent right away and the data follows. If a
 * request fails here, the browser simply makes it again and shows any error itself.
 */
const Prefetch: FC<PrefetchProps> = ({ queries, children }) => {
  // One client per render: it must never be shared between requests (and so between users).
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      dehydrate: {
        shouldDehydrateQuery: (query) => defaultShouldDehydrateQuery(query) || query.state.status === "pending",
      },
    },
  });

  for (const query of queries(axoisServer)) void client.prefetchQuery(query);

  return <PrefetchBoundary state={dehydrate(client)}>{children}</PrefetchBoundary>;
};

export default Prefetch;
