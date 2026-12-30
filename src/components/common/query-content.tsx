"use client";
import { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import QueryError from "./query-error";

export interface QueryContentProps<T> {
  query: UseQueryResult<T, Error>;
  /** Shown on the first load only. */
  skeleton: ReactNode;
  children: (data: T) => ReactNode;
}

/** Skeleton on first load, error + retry when there's nothing to show, otherwise the content. */
const QueryContent = <T,>({ query, skeleton, children }: QueryContentProps<T>) => {
  const { data, error, isError, isFetching, refetch } = query;

  if (data === undefined) {
    return isError ? (
      <QueryError error={error} onRetry={() => refetch()} retrying={isFetching} />
    ) : (
      <>{skeleton}</>
    );
  }

  return (
    <>
      {isError && <QueryError stale error={error} onRetry={() => refetch()} retrying={isFetching} />}
      {children(data)}
    </>
  );
};

export default QueryContent;
