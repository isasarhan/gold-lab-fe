"use client";
import React, { FC } from "react";
import { toast } from "sonner";
import ConfirmDeleteDialog from "@/components/common/confirm-delete-dialog";
import { useDeleteExpenseCategory } from "@/queries/expense-categories";
import { IExpenseCategory } from "@/types/expense";

export interface DeleteCategoryDialogProps {
  category: IExpenseCategory;
  onClose: () => void;
}

const DeleteCategoryDialog: FC<DeleteCategoryDialogProps> = ({ category, onClose }) => {
  const { mutateAsync: deleteCategory } = useDeleteExpenseCategory();

  const handleDelete = async () => {
    await deleteCategory(category._id);
    toast.success("Category deleted successfully!");
  };

  return (
    <ConfirmDeleteDialog
      title={<>Delete “{category.name}”?</>}
      description={
        <>
          A category that has expenses can&apos;t be deleted.
        </>
      }
      onConfirm={handleDelete}
      onClose={onClose}
    />
  );
};

export default DeleteCategoryDialog;
