import { monthRange } from "@/lib/dates";


/** Next's `searchParams` page prop. */
export type PageSearchParams = Record<string, string | string[] | undefined>;

/** Reads the page prop the way `URLSearchParams.get` does, so server and browser build the same query key. */
const reader = (params: PageSearchParams | URLSearchParams) => (name: string) => {
  if (params instanceof URLSearchParams) return params.get(name) ?? undefined;
  const value = params[name];
  return Array.isArray(value) ? value[0] : value;
};

/** Filters of the transaction lists (invoices, receipts). */
export const transactionFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  return {
    searchTerm: get("query"),
    customer: get("customer"),
    startDate: get("startDate"),
    endDate: get("endDate"),
    page: get("page"),
  };
};

export const balanceFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  return { searchTerm: get("query"), sort: get("sort"), page: get("page") };
};

/** Filters of the plain lists (customers, employees). */
export const listFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  return { searchTerm: get("query"), page: get("page") };
};

export const analyticsFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  return { year: get("year"), month: get("month"), startDate: get("startDate"), endDate: get("endDate") };
};

/** Filters of the supplier lists (supplies, supply payments). */
export const supplierTransactionFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  return {
    searchTerm: get("query"),
    supplier: get("supplier"),
    startDate: get("startDate"),
    endDate: get("endDate"),
    page: get("page"),
  };
};

export type SupplierTransactionFilters = ReturnType<typeof supplierTransactionFilters>;

export const attendanceFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  return { employee: get("employee"), month: get("month"), year: get("year") };
};

/** Days as yyyy-MM-dd, both included. Defaults to the current month. */
export const salaryFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  const [startDate, endDate] = [get("startDate"), get("endDate")];
  return {
    ...(startDate && endDate ? { startDate, endDate } : monthRange(new Date())),
    searchTerm: get("query"),
    employee: get("employee"),
    page: get("page"),
  };
};

export type SalaryFilters = ReturnType<typeof salaryFilters>;

/**
 * Days as yyyy-MM-dd, both included. Without dates: the current month, or every date for
 * `period=all` and for a search.
 */
export const expenseFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  const [searchTerm, startDate, endDate] = [get("query") || undefined, get("startDate"), get("endDate")];
  const dates =
    startDate && endDate
      ? { startDate, endDate }
      : get("period") === "all" || searchTerm
        ? { startDate: undefined, endDate: undefined }
        : monthRange(new Date());
  return { searchTerm, ...dates, category: get("category"), type: get("type"), page: get("page") };
};

export type ExpenseFilters = ReturnType<typeof expenseFilters>;

/** Filters of the factory's gold history. */
export const goldMovementFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  return {
    searchTerm: get("query"),
    startDate: get("startDate"),
    endDate: get("endDate"),
    line: get("line"),
    section: get("section"),
    employee: get("employee"),
    karatGroup: get("karatGroup"),
    page: get("page"),
  };
};

export type GoldMovementFilters = ReturnType<typeof goldMovementFilters>;

/** The lists of melts and closing counts: only pages. */
export const factoryRecordFilters = (params: PageSearchParams | URLSearchParams) => ({ page: reader(params)("page") });

export type FactoryRecordFilters = ReturnType<typeof factoryRecordFilters>;

export const lossFilters = (params: PageSearchParams | URLSearchParams) => {
  const get = reader(params);
  return { startDate: get("startDate"), endDate: get("endDate"), line: get("line") };
};

export type LossFilters = ReturnType<typeof lossFilters>;

export const userFilters = (params: PageSearchParams | URLSearchParams) => ({ searchTerm: reader(params)("query") });
