import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import { addExpense, deleteExpense, getAllExpenses, updateExpense } from "@/network/external/expenses";
import { IExpense, ISaveExpense } from "@/types/expense";
import { IPaginatedResponse } from "@/types/pagination";
import type { ExpenseFilters } from "./filters";
import { useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

/** `totalAmount` covers every matching expense, not only the page. */
export type ExpenseList = IPaginatedResponse<IExpense> & { totalAmount: number };

export const expenseListOptions = (filters: ExpenseFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.expenses, "list", filters],
    queryFn: (): Promise<ExpenseList> => getAllExpenses(filters, http),
    placeholderData: keepPreviousData,
  });

export const useAddExpense = () => {
  const refresh = useRefreshAfterSave(["expenses"]);
  return useMutation({ mutationFn: (expense: ISaveExpense) => addExpense(expense), onSuccess: refresh });
};

export const useUpdateExpense = () => {
  const refresh = useRefreshAfterSave(["expenses"]);
  return useMutation({
    mutationFn: ({ id, expense }: { id: string; expense: ISaveExpense }) => updateExpense(id, expense),
    onSuccess: refresh,
  });
};

export const useDeleteExpense = () => {
  const refresh = useRefreshAfterSave(["expenses"]);
  return useMutation({ mutationFn: (id: string) => deleteExpense(id), onSuccess: refresh });
};
