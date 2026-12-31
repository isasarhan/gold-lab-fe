"use client";
import React, { FC } from "react";
import { toast } from "sonner";
import ConfirmDeleteDialog from "@/components/common/confirm-delete-dialog";
import { formatUsd } from "@/lib/currency";
import { dateFormatter } from "@/lib/dateFormatter";
import { fromDay } from "@/lib/dates";
import { useDeleteExpense } from "@/queries/expenses";
import { IExpense } from "@/types/expense";

export interface DeleteExpenseDialogProps {
  expense: IExpense;
  onClose: () => void;
}

const DeleteExpenseDialog: FC<DeleteExpenseDialogProps> = ({ expense, onClose }) => {
  const { mutateAsync: deleteExpense } = useDeleteExpense();

  const handleDelete = async () => {
    await deleteExpense(expense._id);
    toast.success("Expense deleted successfully!");
  };

  return (
    <ConfirmDeleteDialog
      title={<>Delete this expense?</>}
      description={
        <>
          {formatUsd(expense.amount)} for “{expense.description || expense.category?.name}” on {dateFormatter(fromDay(expense.date).toString())}.
          This can&apos;t be undone.
        </>
      }
      onConfirm={handleDelete}
      onClose={onClose}
    />
  );
};

export default DeleteExpenseDialog;
