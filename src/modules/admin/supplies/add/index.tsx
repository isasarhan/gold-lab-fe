"use client";
import React, { FC } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import { useAddSupplies } from "@/queries/supplies";
import { Karat } from "@/types/invoice";
import SupplyForm from "@/components/form/SupplyForm";
import {
  createSupplySchema,
  SupplyValues,
} from "@/components/form/SupplyForm/validation";
import { logger } from "@/lib/logging";

const AddSupplyModule: FC = () => {
  const { mutateAsync: addItems, isPending } = useAddSupplies();
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const supplyForm = useForm({
    mode: "onBlur",
    resolver: zodResolver(createSupplySchema()),
    defaultValues: {
      karat: Karat.K18,
      date: new Date(),
    },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSave = async (supplies: SupplyValues[]) => {
    try {
      await addItems(supplies);
      toast.success("Supplies added successfully!");
      return true;
    } catch (e: any) {
      toast.error(getErrorMessage(e));
      return false;
    }
  };

  return (
    <>
      <SupplyForm
        form={supplyForm}
        onSubmit={handleSave}
        onError={handleError}
        isLoading={isPending}
      />
    </>
  );
};

export default AddSupplyModule;
