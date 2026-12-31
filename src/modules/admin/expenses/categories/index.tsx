"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlusCircle } from "lucide-react";
import { createExpenseCategoryColumns } from "@/components/columns/expense-categories-columns";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import { Button } from "@/components/ui/button";
import { expenseCategoryListOptions } from "@/queries/expense-categories";
import { IExpenseCategory } from "@/types/expense";
import CategoryDialog from "./components/category-dialog";
import DeleteCategoryDialog from "./components/delete-category-dialog";

export interface ExpenseCategoriesModuleProps {
  canModify?: boolean;
}

const ExpenseCategoriesModule: FC<ExpenseCategoriesModuleProps> = ({ canModify = false }) => {
  const query = useQuery(expenseCategoryListOptions());
  const [adding, setAdding] = useState(false);
  // Kept here and not in the rows: a refresh can move another category into the row of an open dialog.
  const [editing, setEditing] = useState<IExpenseCategory | null>(null);
  const [deleting, setDeleting] = useState<IExpenseCategory | null>(null);
  const columns = useMemo(
    () => createExpenseCategoryColumns(canModify ? { onEdit: setEditing, onDelete: setDeleting } : undefined),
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
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} />}>
        {(categories) => <Table data={categories} columns={columns} />}
      </QueryContent>
      {adding && <CategoryDialog onClose={() => setAdding(false)} />}
      {editing && <CategoryDialog category={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteCategoryDialog category={deleting} onClose={() => setDeleting(null)} />}
    </div>
  );
};

export default ExpenseCategoriesModule;
