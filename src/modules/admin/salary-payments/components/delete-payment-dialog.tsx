"use client";
import React, { FC } from "react";
import { toast } from "sonner";
import ConfirmDeleteDialog from "@/components/common/confirm-delete-dialog";
import { dateFormatter } from "@/lib/dateFormatter";
import { fromDay } from "@/lib/dates";
import { useDeleteSalaryPayment } from "@/queries/salaries";
import { ISalaryPayment } from "@/types/salary-payment";

export interface DeletePaymentDialogProps {
  payment: ISalaryPayment;
  onClose: () => void;
}

const DeletePaymentDialog: FC<DeletePaymentDialogProps> = ({ payment, onClose }) => {
  const { mutateAsync: deletePayment } = useDeleteSalaryPayment();

  const handleDelete = async () => {
    await deletePayment(payment._id);
    toast.success("Salary payment deleted successfully!");
  };

  return (
    <ConfirmDeleteDialog
      title={<>Delete this payment?</>}
      description={
        <>
          ${payment.amount} paid to {payment.employee.name} on {dateFormatter(fromDay(payment.date).toString())}. This
          can&apos;t be undone.
        </>
      }
      onConfirm={handleDelete}
      onClose={onClose}
    />
  );
};

export default DeletePaymentDialog;
