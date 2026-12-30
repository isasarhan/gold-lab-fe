"use client";
import { ISupplier } from "@/types/supplier";
import React, { FC } from "react";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import { updateSupplier } from "@/network/external/supplier";
import { zodResolver } from "@hookform/resolvers/zod";
import { createSupplierSchema } from "@/components/form/SupplierForm/validation";
import SupplierForm from "@/components/form/SupplierForm";
import { logger } from "@/lib/logging";

export interface EditSupplierModuleProps {
  supplier: ISupplier;
}
const EditSupplierModule: FC<EditSupplierModuleProps> = ({ supplier }) => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const supplierForm = useForm({
    mode: "onBlur",
    resolver: zodResolver(createSupplierSchema()),
    defaultValues: {
      ...supplier,
    },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSubmit = async (data: any) => {
    try {
      const { name, phone, weight, cash, silver, description } = data;
      await updateSupplier(supplier._id!, {
        name,
        phone,
        weight,
        cash,
        silver,
        description,
      });
      toast.success("Supplier updated successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardDescription>
          Fill in the details to create a new supplier
        </CardDescription>
      </CardHeader>
      <SupplierForm
        form={supplierForm}
        onSubmit={handleSubmit}
        onError={handleError}
      />
    </Card>
  );
};

export default EditSupplierModule;
