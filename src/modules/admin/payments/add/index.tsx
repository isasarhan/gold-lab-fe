"use client";
import { useAddSupplyPayments } from "@/queries/supply-payments";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { FC } from "react";
import { useForm } from "react-hook-form";
import { Currency } from "@/types/receipts";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import {
  createSupplyPaymentSchema,
  SupplyPaymentValues,
} from "@/components/form/SupplyPaymentForm/validation";
import SupplyPaymentForm from "@/components/form/SupplyPaymentForm";
import { logger } from "@/lib/logging";

const AddPaymentModule: FC = () => {
  const { mutateAsync: addItems, isPending } = useAddSupplyPayments();
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const supplyPaymentForm = useForm({
    resolver: zodResolver(createSupplyPaymentSchema()),
    defaultValues: {
      currency: Currency.Usd,
      karat: 995,
      date: new Date(),
    },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSave = async (payments: SupplyPaymentValues[]) => {
    try {
      await addItems(payments);
      toast.success("Payments added successfully!");
      return true;
    } catch (e: any) {
      toast.error(getErrorMessage(e));
      return false;
    }
  };

  return (
    <>
      <SupplyPaymentForm
        form={supplyPaymentForm}
        onSubmit={handleSave}
        onError={handleError}
        isLoading={isPending}
      />
    </>
  );
};

export default AddPaymentModule;
