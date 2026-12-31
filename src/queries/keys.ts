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
  suppliers: ["suppliers"],
  supplies: ["supplies"],
  supplyPayments: ["supply-payments"],
  employees: ["employees"],
  attendances: ["attendances"],
  salaries: ["salaries"],
  dailyReports: ["daily-reports"],
  users: ["users"],
  expenses: ["expenses"],
  factory: ["factory"],
  expenseCategories: ["expense-categories"],
} as const;

export type QueryRoot = keyof typeof queryRoots;
