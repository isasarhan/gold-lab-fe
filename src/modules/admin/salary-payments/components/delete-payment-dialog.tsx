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
import { dateFormatter } from "@/lib/dateFormatter";
import { fromDay } from "@/lib/dates";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useDeleteSalaryPayment } from "@/queries/salaries";
import { ISalaryPayment } from "@/types/salary-payment";

export interface DeletePaymentDialogProps {
  payment: ISalaryPayment;
  onClose: () => void;
}

const DeletePaymentDialog: FC<DeletePaymentDialogProps> = ({ payment, onClose }) => {
  const { mutateAsync: deletePayment, isPending } = useDeleteSalaryPayment();
  const getErrorMessage = useErrorMessage();

  const handleDelete = async () => {
    try {
      await deletePayment(payment._id);
      toast.success("Salary payment deleted successfully!");
      onClose();
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this payment?</AlertDialogTitle>
          <AlertDialogDescription>
            ${payment.amount} paid to {payment.employee.name} on {dateFormatter(fromDay(payment.date).toString())}. This
            can&apos;t be undone.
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

export default DeletePaymentDialog;
