import type { AxiosInstance } from "axios";
import { queryOptions, useMutation } from "@tanstack/react-query";
import {
  addExpenseCategory,
  deleteExpenseCategory,
  getAllExpenseCategories,
  updateExpenseCategory,
} from "@/network/external/expense-categories";
import { IExpenseCategory } from "@/types/expense";
import { useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

/** Every category: the API doesn't page this list, so dropdowns share it. */
export const expenseCategoryListOptions = (http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.expenseCategories, "list"],
    queryFn: (): Promise<IExpenseCategory[]> => getAllExpenseCategories(http),
  });

/** The category's name is also shown on expenses. */
const useRefreshExpenseCategories = () => useRefreshAfterSave(["expenseCategories", "expenses"]);

/** Adds a category, or renames the one with `id`. */
export const useSaveExpenseCategory = () => {
  const refresh = useRefreshExpenseCategories();
  return useMutation({
    mutationFn: ({ id, name }: { id?: string; name: string }) =>
      id ? updateExpenseCategory(id, name) : addExpenseCategory(name),
    onSuccess: refresh,
  });
};

export const useDeleteExpenseCategory = () => {
  const refresh = useRefreshExpenseCategories();
  return useMutation({ mutationFn: (id: string) => deleteExpenseCategory(id), onSuccess: refresh });
};
