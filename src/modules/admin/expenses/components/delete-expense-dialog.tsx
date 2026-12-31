"use client";
import React, { FC } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { formatUsd } from "@/lib/currency";
import { dateFormatter } from "@/lib/dateFormatter";
import { fromDay } from "@/lib/dates";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useDeleteExpense } from "@/queries/expenses";
import { IExpense } from "@/types/expense";

export interface DeleteExpenseDialogProps {
  expense: IExpense;
  onClose: () => void;
}

const DeleteExpenseDialog: FC<DeleteExpenseDialogProps> = ({ expense, onClose }) => {
  const { mutateAsync: deleteExpense, isPending } = useDeleteExpense();
  const getErrorMessage = useErrorMessage();

  const handleDelete = async () => {
    try {
      await deleteExpense(expense._id);
      toast.success("Expense deleted successfully!");
      onClose();
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this expense?</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            {formatUsd(expense.amount)} for “{expense.description || expense.category?.name}” on {dateFormatter(fromDay(expense.date).toString())}.
            This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button variant="destructive" loading={isPending} onClick={handleDelete}>
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteExpenseDialog;
