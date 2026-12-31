"use client";
import React, { FC } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import ExpenseForm from "@/components/form/ExpenseForm";
import { createExpenseSchema, ExpenseValues } from "@/components/form/ExpenseForm/validation";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fromDay, toDay } from "@/lib/dates";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useUpdateExpense } from "@/queries/expenses";
import { IExpense } from "@/types/expense";

export interface EditExpenseDialogProps {
  expense: IExpense;
  onClose: () => void;
}

const EditExpenseDialog: FC<EditExpenseDialogProps> = ({ expense, onClose }) => {
  const { mutateAsync: updateExpense, isPending } = useUpdateExpense();
  const getErrorMessage = useErrorMessage();
  const form = useForm({
    resolver: zodResolver(createExpenseSchema()),
    defaultValues: {
      amount: expense.amount,
      description: expense.description ?? "",
      date: fromDay(expense.date),
      category: expense.category?._id ?? "",
      type: expense.type,
    },
  });

  const onSubmit = async (data: ExpenseValues) => {
    try {
      await updateExpense({ id: expense._id, expense: { ...data, date: toDay(data.date) } });
      toast.success("Expense updated successfully!");
      onClose();
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit expense</DialogTitle>
          <DialogDescription>Change the details and save.</DialogDescription>
        </DialogHeader>
        <ExpenseForm form={form} onSubmit={onSubmit} isLoading={isPending} submitText="Save" />
      </DialogContent>
    </Dialog>
  );
};

export default EditExpenseDialog;
