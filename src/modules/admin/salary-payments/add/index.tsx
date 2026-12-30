"use client";
import React, { FC } from "react";

import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import { months } from "@/lib/dates";
import { useAddSalaryPayment } from "@/queries/salaries";
import {
  createSalaryPaymentSchema,
  SalaryPaymentValues,
} from "@/components/form/SalaryPaymentForm/validation";
import SalaryPaymentForm from "@/components/form/SalaryPaymentForm";
import { logger } from "@/lib/logging";

const AddSalaryPaymentModule: FC = () => {
  const { mutateAsync: addSalaryPayment, isPending } = useAddSalaryPayment();
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const salaryPaymentForm = useForm({
    resolver: zodResolver(createSalaryPaymentSchema()),
    defaultValues: {
      month: months[new Date().getMonth()],
      year: new Date().getFullYear().toString(),
      date: new Date(),
    },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const onSubmit = async (data: SalaryPaymentValues) => {
    try {
      await addSalaryPayment(data);
      // Empty the form, so a second click can't pay twice.
      salaryPaymentForm.reset();
      toast.success("salary payment added successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardDescription>
          Fill in the details to create a new employee payment
        </CardDescription>
      </CardHeader>
      <SalaryPaymentForm
        form={salaryPaymentForm}
        onSubmit={onSubmit}
        onError={handleError}
        isLoading={isPending}
      />
    </Card>
  );
};

export default AddSalaryPaymentModule;
