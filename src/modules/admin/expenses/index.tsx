"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createExpenseColumns } from "@/components/columns/expenses-columns";
import QueryContent from "@/components/common/query-content";
import Table from "@/components/common/table";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { formatUsd } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { expenseListOptions } from "@/queries/expenses";
import { expenseFilters } from "@/queries/filters";
import { IExpense } from "@/types/expense";
import DeleteExpenseDialog from "./components/delete-expense-dialog";
import EditExpenseDialog from "./components/edit-expense-dialog";
import ExpensesFilter from "./components/expenses-filter";
import ExpensesSkeleton from "./skeleton";

export interface ExpensesModuleProps {
  canModify?: boolean;
}

const ExpensesModule: FC<ExpensesModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const query = useQuery(expenseListOptions(expenseFilters(searchParams)));
  // Kept here and not in the rows: a refresh can move another expense into the row of an open dialog.
  const [editing, setEditing] = useState<IExpense | null>(null);
  const [deleting, setDeleting] = useState<IExpense | null>(null);
  const columns = useMemo(
    () => createExpenseColumns(canModify ? { onEdit: setEditing, onDelete: setDeleting } : undefined),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      {/* The key makes the form follow the URL, e.g. when going back. */}
      <ExpensesFilter key={searchParams.toString()} />
      <QueryContent query={query} skeleton={<ExpensesSkeleton columns={columns.length} />}>
        {(expenses) => (
          <>
            <div
              className={cn(
                "flex h-15 items-center justify-between rounded-xl border bg-card px-4 shadow-sm transition-opacity motion-reduce:transition-none",
                query.isPlaceholderData && "opacity-60",
              )}
            >
              <span className="text-sm text-muted-foreground">Total spent</span>
              <span className="text-xl font-bold">{formatUsd(expenses.totalAmount)}</span>
            </div>
            <Table
              data={expenses.data}
              columns={columns}
              page={expenses.page}
              pages={expenses.pages}
              total={expenses.total}
              isUpdating={query.isPlaceholderData}
            />
          </>
        )}
      </QueryContent>
      {editing && <EditExpenseDialog expense={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteExpenseDialog expense={deleting} onClose={() => setDeleting(null)} />}
    </div>
  );
};

export default ExpensesModule;
