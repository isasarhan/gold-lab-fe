"use client";
import { FC, ReactNode, useEffect, useMemo } from "react";
import { DehydratedState, HydrationBoundary, QueryClient, useQueryClient } from "@tanstack/react-query";

interface Gate {
  isOpen: boolean;
  opened: Promise<void>;
  open: () => void;
}

// Kept per client, not per component: React may throw away a first render and start over.
const gates = new WeakMap<QueryClient, Gate>();

const gateOf = (client: QueryClient) => {
  let gate = gates.get(client);
  if (!gate) {
    let resolve = () => {};
    const opened = new Promise<void>((done) => (resolve = done));
    const created: Gate = {
      isOpen: false,
      opened,
      open: () => {
        created.isOpen = true;
        resolve();
      },
    };
    gate = created;
    gates.set(client, gate);
  }
  return gate;
};

/**
 * HydrationBoundary that holds streamed data back until the page has hydrated.
 *
 * Without this, data that arrives between the HTML and hydration makes the browser's first render show
 * rows where the HTML has a skeleton, and React reports a hydration mismatch. Later navigations aren't
 * hydrated, so their data is used right away.
 */
const PrefetchBoundary: FC<{ state: DehydratedState; children: ReactNode }> = ({ state, children }) => {
  const client = useQueryClient();
  const gate = gateOf(client);

  const held = useMemo<DehydratedState>(
    () =>
      gate.isOpen
        ? state
        : {
            ...state,
            queries: state.queries.map((query) => {
              const { promise } = query;
              if (!promise) return query;
              const held = gate.opened.then(() => promise);
              // The query handles a failure by asking again; don't report it as uncaught too.
              held.catch(() => {});
              return { ...query, promise: held };
            }),
          },
    [state, gate],
  );

  useEffect(() => gate.open(), [gate]);

  return <HydrationBoundary state={held}>{children}</HydrationBoundary>;
};

export default PrefetchBoundary;
