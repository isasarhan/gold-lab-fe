"use client";
import React, { FC } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import ExpenseCategoryForm from "@/components/form/ExpenseCategoryForm";
import { createExpenseCategorySchema, ExpenseCategoryValues } from "@/components/form/ExpenseCategoryForm/validation";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useSaveExpenseCategory } from "@/queries/expense-categories";
import { IExpenseCategory } from "@/types/expense";

export interface CategoryDialogProps {
  /** The category to rename; without it a new one is added. */
  category?: IExpenseCategory;
  onClose: () => void;
}

const CategoryDialog: FC<CategoryDialogProps> = ({ category, onClose }) => {
  const { mutateAsync: saveCategory, isPending } = useSaveExpenseCategory();
  const getErrorMessage = useErrorMessage();
  const form = useForm({
    resolver: zodResolver(createExpenseCategorySchema()),
    defaultValues: { name: category?.name ?? "" },
  });

  const onSubmit = async ({ name }: ExpenseCategoryValues) => {
    try {
      await saveCategory({ id: category?._id, name });
      toast.success(category ? "Category renamed successfully!" : "Category added successfully!");
      onClose();
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{category ? "Rename category" : "New category"}</DialogTitle>
          <DialogDescription>
            {category ? "Its expenses will show the new name." : "Use categories to group and filter expenses."}
          </DialogDescription>
        </DialogHeader>
        <ExpenseCategoryForm form={form} onSubmit={onSubmit} isLoading={isPending} />
      </DialogContent>
    </Dialog>
  );
};

export default CategoryDialog;
