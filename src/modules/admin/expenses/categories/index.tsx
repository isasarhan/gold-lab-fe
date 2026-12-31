"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlusCircle } from "lucide-react";
import { createExpenseCategoryColumns } from "@/components/columns/expense-categories-columns";
import QueryContent from "@/components/common/query-content";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { Button } from "@/components/ui/button";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { matchesSearch } from "@/lib/utils";
import { expenseCategoryListOptions } from "@/queries/expense-categories";
import { IExpenseCategory } from "@/types/expense";
import CategoryDialog from "./components/category-dialog";
import DeleteCategoryDialog from "./components/delete-category-dialog";

export interface ExpenseCategoriesModuleProps {
  canModify?: boolean;
}

const ExpenseCategoriesModule: FC<ExpenseCategoriesModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const query = useQuery(expenseCategoryListOptions());
  const search = searchParams.get("query");
  const [adding, setAdding] = useState(false);
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [viewing, setViewing] = useState<IExpenseCategory | null>(null);
  const [editing, setEditing] = useState<IExpenseCategory | null>(null);
  const [deleting, setDeleting] = useState<IExpenseCategory | null>(null);
  const columns = useMemo(
    () =>
      createExpenseCategoryColumns({
        view: setViewing,
        edit: canModify ? setEditing : undefined,
        delete: canModify ? setDeleting : undefined,
      }),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      {canModify && (
        <Button className="self-end" onClick={() => setAdding(true)}>
          Add Category
          <PlusCircle />
        </Button>
      )}
      <TableToolbar search="name" />
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} />}>
        {(list) => (
          <Table data={list.filter(({ name }) => matchesSearch(search, name))} columns={columns} isUpdating={query.isPlaceholderData} onRowClick={setViewing} />
        )}
      </QueryContent>
      {adding && <CategoryDialog onClose={() => setAdding(false)} />}
      {viewing && (
        <RecordDetailsDialog
          title={viewing.name}
          fields={[
            { label: "Name", value: viewing.name },
          ]}
          edit={canModify ? () => setEditing(viewing) : undefined}
          onDelete={canModify ? () => setDeleting(viewing) : undefined}
          onClose={() => setViewing(null)}
        />
      )}
      {editing && <CategoryDialog category={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteCategoryDialog category={deleting} onClose={() => setDeleting(null)} />}
    </div>
  );
};

export default ExpenseCategoriesModule;
