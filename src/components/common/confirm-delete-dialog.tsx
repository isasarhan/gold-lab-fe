"use client";
import React, { FC, ReactNode, useState } from "react";
import { useTranslations } from "next-intl";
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

export interface ConfirmDeleteDialogProps {
  title: ReactNode;
  description: ReactNode;
  /** "Delete" when left out. */
  confirmText?: string;
  /** If it fails, the error is shown and the dialog stays open. */
  onConfirm: () => unknown;
  onClose: () => void;
}

/** Keep the record to delete in the module, not in the table row: a refresh can put another record in that row. */
const ConfirmDeleteDialog: FC<ConfirmDeleteDialogProps> = ({ title, description, confirmText, onConfirm, onClose }) => {
  const t = useTranslations("common.table");
  const getErrorMessage = useErrorMessage();
  const [isPending, setIsPending] = useState(false);

  const handleConfirm = async () => {
    setIsPending(true);
    try {
      await onConfirm();
      onClose();
    } catch (e) {
      toast.error(getErrorMessage(e));
      setIsPending(false);
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{t("cancel")}</AlertDialogCancel>
          <Button type="button" variant="destructive" loading={isPending} onClick={handleConfirm}>
            {confirmText ?? t("delete")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ConfirmDeleteDialog;
