import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { expenseCategoryListOptions } from "@/queries/expense-categories";
import { IExpenseCategory } from "@/types/expense";

const NO_CATEGORIES: IExpenseCategory[] = [];

/** Expense categories for a dropdown, and what the dropdown says while it has none. */
export const useExpenseCategorySelect = () => {
  const t = useTranslations("common.data");
  const { data, isPending, isError } = useQuery(expenseCategoryListOptions());

  return {
    options: (data ?? NO_CATEGORIES).map((category) => ({ value: category._id, label: category.name })),
    emptyText: isPending ? t("loading") : isError && !data ? t("optionsFailed") : undefined,
    /** Loaded, and nobody has added a category yet. */
    isEmpty: data?.length === 0,
  };
};
