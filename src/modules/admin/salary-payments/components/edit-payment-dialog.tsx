"use client";
import React, { FC } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import SalaryPaymentForm from "@/components/form/SalaryPaymentForm";
import { createSalaryPaymentSchema, SalaryPaymentValues } from "@/components/form/SalaryPaymentForm/validation";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fromDay, toDay } from "@/lib/dates";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useUpdateSalaryPayment } from "@/queries/salaries";
import { ISalaryPayment } from "@/types/salary-payment";

export interface EditPaymentDialogProps {
  payment: ISalaryPayment;
  onClose: () => void;
}

const EditPaymentDialog: FC<EditPaymentDialogProps> = ({ payment, onClose }) => {
  const { mutateAsync: updatePayment, isPending } = useUpdateSalaryPayment();
  const getErrorMessage = useErrorMessage();
  const form = useForm({
    resolver: zodResolver(createSalaryPaymentSchema()),
    defaultValues: {
      employee: payment.employee._id,
      date: fromDay(payment.date),
      amount: payment.amount,
      type: payment.type,
      description: payment.description ?? "",
    },
  });

  // The API doesn't let a payment move to another employee.
  const onSubmit = async ({ date, amount, type, description }: SalaryPaymentValues) => {
    try {
      await updatePayment({ id: payment._id, payment: { date: toDay(date), amount, type, description } });
      toast.success("Salary payment updated successfully!");
      onClose();
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit payment</DialogTitle>
          <DialogDescription>{payment.employee.name}</DialogDescription>
        </DialogHeader>
        <SalaryPaymentForm form={form} onSubmit={onSubmit} isLoading={isPending} hiddenInputs={["employee"]} submitText="Save" />
      </DialogContent>
    </Dialog>
  );
};

export default EditPaymentDialog;
