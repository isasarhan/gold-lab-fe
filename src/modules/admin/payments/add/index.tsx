"use client";
import { addSupplyPaymentBulk } from "@/network/external/supply-payments";
import { ISupplier } from "@/types/supplier";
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

export interface AddPaymentModuleProps {
  suppliers: ISupplier[];
}
const AddPaymentModule: FC<AddPaymentModuleProps> = ({ suppliers }) => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const supplyPaymentForm = useForm({
    resolver: zodResolver(createSupplyPaymentSchema()),
    defaultValues: {
      currency: Currency.Usd,
      karat: 995,
    },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSave = async (payments: SupplyPaymentValues[]) => {
    try {
      await addSupplyPaymentBulk(payments).then(() => {
        toast.success("Payments added successfully!");
      });
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <>
      <SupplyPaymentForm
        form={supplyPaymentForm}
        onSubmit={handleSave}
        suppliers={suppliers}
        onError={handleError}
      />
    </>
  );
};

export default AddPaymentModule;
