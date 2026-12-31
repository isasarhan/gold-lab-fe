import Title from "@/components/common/title";
import ExpensesModule from "@/modules/admin/expenses";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { expenseCategoryListOptions } from "@/queries/expense-categories";
import { expenseListOptions } from "@/queries/expenses";
import { expenseFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import React, { FC } from "react";

export interface ExpensesPageProps {
  searchParams: Promise<PageSearchParams>;
}

const ExpensesPage: FC<ExpensesPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'expenses');

  return (
    <>
      <Title
        text="Expenses"
        buttonText={canAdd ? "Add Expense" : undefined}
        url={canAdd ? "/admin/expenses/add" : undefined}
      />
      <Prefetch
        queries={(http) =>
          canRead(role, 'expenses')
            ? [expenseCategoryListOptions(http), expenseListOptions(expenseFilters(params), http)]
            : []
        }
      >
        <ExpensesModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default ExpensesPage;
