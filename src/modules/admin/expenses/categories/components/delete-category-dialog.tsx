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
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useDeleteExpenseCategory } from "@/queries/expense-categories";
import { IExpenseCategory } from "@/types/expense";

export interface DeleteCategoryDialogProps {
  category: IExpenseCategory;
  onClose: () => void;
}

const DeleteCategoryDialog: FC<DeleteCategoryDialogProps> = ({ category, onClose }) => {
  const { mutateAsync: deleteCategory, isPending } = useDeleteExpenseCategory();
  const getErrorMessage = useErrorMessage();

  const handleDelete = async () => {
    try {
      await deleteCategory(category._id);
      toast.success("Category deleted successfully!");
      onClose();
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “{category.name}”?</AlertDialogTitle>
          <AlertDialogDescription>A category that has expenses can&apos;t be deleted.</AlertDialogDescription>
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

export default DeleteCategoryDialog;
