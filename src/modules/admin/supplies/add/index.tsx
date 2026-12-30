"use client";
import React, { FC } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import { ISupplier } from "@/types/supplier";
import { addSupplyBulk } from "@/network/external/supplies";
import { Karat } from "@/types/invoice";
import SupplyForm from "@/components/form/SupplyForm";
import {
  createSupplySchema,
  SupplyValues,
} from "@/components/form/SupplyForm/validation";
import { logger } from "@/lib/logging";

export interface AddSupplyModuleProps {
  suppliers: ISupplier[];
}

const AddSupplyModule: FC<AddSupplyModuleProps> = ({ suppliers }) => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const supplyForm = useForm({
    mode: "onBlur",
    resolver: zodResolver(createSupplySchema()),
    defaultValues: {
      karat: Karat.K18,
    },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSave = async (supplies: SupplyValues[]) => {
    try {
      await addSupplyBulk(supplies).then(() => {
        toast.success("Supplies added successfully!");
      });
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <>
      <SupplyForm
        suppliers={suppliers}
        form={supplyForm}
        onSubmit={handleSave}
        onError={handleError}
      />
    </>
  );
};

export default AddSupplyModule;
