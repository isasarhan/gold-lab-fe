/**
 * The first part of every query key. Refreshing `queryRoots.invoices` refreshes every invoice query,
 * whatever its filters.
 */
export const queryRoots = {
  invoices: ["invoices"],
  receipts: ["receipts"],
  balances: ["balances"],
  customers: ["customers"],
  analytics: ["analytics"],
} as const;

export type QueryRoot = keyof typeof queryRoots;
