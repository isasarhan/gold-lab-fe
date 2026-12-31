"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createExpenseColumns } from "@/components/columns/expenses-columns";
import QueryContent from "@/components/common/query-content";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { formatUsd } from "@/lib/currency";
import { dateFormatter } from "@/lib/dateFormatter";
import { fromDay } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { expenseListOptions } from "@/queries/expenses";
import { expenseFilters } from "@/queries/filters";
import { EXPENSE_TYPE_LABELS, IExpense } from "@/types/expense";
import DeleteExpenseDialog from "./components/delete-expense-dialog";
import EditExpenseDialog from "./components/edit-expense-dialog";
import ExpensesFilter, { useAppliedExpenseFilters } from "./components/expenses-filter";
import ExpensesSkeleton from "./skeleton";

export interface ExpensesModuleProps {
  canModify?: boolean;
}

const ExpensesModule: FC<ExpensesModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const applied = useAppliedExpenseFilters();
  const query = useQuery(expenseListOptions(expenseFilters(searchParams)));
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [viewing, setViewing] = useState<IExpense | null>(null);
  const [editing, setEditing] = useState<IExpense | null>(null);
  const [deleting, setDeleting] = useState<IExpense | null>(null);
  const columns = useMemo(
    () =>
      createExpenseColumns({
        view: setViewing,
        edit: canModify ? setEditing : undefined,
        delete: canModify ? setDeleting : undefined,
      }),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      <TableToolbar
        search="description"
        applied={applied}
        filterForm={(close) => <ExpensesFilter onDone={close} />}
      />
      <QueryContent query={query} skeleton={<ExpensesSkeleton columns={columns.length} />}>
        {(list) => (
          <>
            <div
              className={cn(
                "flex h-15 items-center justify-between rounded-xl border bg-card px-4 shadow-sm transition-opacity motion-reduce:transition-none",
                query.isPlaceholderData && "opacity-60",
              )}
            >
              <span className="text-sm text-muted-foreground">Total spent</span>
              <span className="text-xl font-bold">{formatUsd(list.totalAmount)}</span>
            </div>
            <Table
              data={list.data}
              columns={columns}
              page={list.page}
              pages={list.pages}
              total={list.total}
              isUpdating={query.isPlaceholderData}
              onRowClick={setViewing}
            />
          </>
        )}
      </QueryContent>
      {viewing && (
        <RecordDetailsDialog
          title={viewing.category?.name ?? "Expense"}
          fields={[
            { label: "Date", value: dateFormatter(fromDay(viewing.date).toString()) },
            { label: "Type", value: EXPENSE_TYPE_LABELS[viewing.type] },
            { label: "Amount", value: formatUsd(viewing.amount) },
            { label: "Description", value: viewing.description },
          ]}
          edit={canModify ? () => setEditing(viewing) : undefined}
          onDelete={canModify ? () => setDeleting(viewing) : undefined}
          onClose={() => setViewing(null)}
        />
      )}
      {editing && <EditExpenseDialog expense={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteExpenseDialog expense={deleting} onClose={() => setDeleting(null)} />}
    </div>
  );
};

export default ExpensesModule;
