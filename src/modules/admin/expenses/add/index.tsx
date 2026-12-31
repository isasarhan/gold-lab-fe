"use client";
import React, { FC } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import ExpenseForm from "@/components/form/ExpenseForm";
import { createExpenseSchema, ExpenseValues } from "@/components/form/ExpenseForm/validation";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import { toDay } from "@/lib/dates";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { logger } from "@/lib/logging";
import { useAddExpense } from "@/queries/expenses";
import { ExpenseType } from "@/types/expense";

const AddExpenseModule: FC = () => {
  const { mutateAsync: addExpense, isPending } = useAddExpense();
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const form = useForm({
    resolver: zodResolver(createExpenseSchema()),
    defaultValues: { date: new Date(), type: ExpenseType.OneTime },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const onSubmit = async (data: ExpenseValues) => {
    try {
      await addExpense({ ...data, date: toDay(data.date) });
      // Empty the form, so a second click can't add it twice.
      form.reset();
      toast.success("Expense added successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardDescription>Fill in the details to add an expense</CardDescription>
      </CardHeader>
      <ExpenseForm form={form} onSubmit={onSubmit} onError={handleError} isLoading={isPending} />
    </Card>
  );
};

export default AddExpenseModule;
