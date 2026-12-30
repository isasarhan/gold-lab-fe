"use client";
import { ISupplier } from "@/types/supplier";
import React, { FC } from "react";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import { supplierEditOptions, useUpdateSupplier } from "@/queries/suppliers";
import { zodResolver } from "@hookform/resolvers/zod";
import { createSupplierSchema } from "@/components/form/SupplierForm/validation";
import SupplierForm from "@/components/form/SupplierForm";
import { logger } from "@/lib/logging";

export interface EditSupplierModuleProps {
  id: string;
}
const EditSupplierModule: FC<EditSupplierModuleProps> = ({ id }) => {
  const query = useQuery(supplierEditOptions(id));

  return (
    <QueryContent query={query} skeleton={<FormSkeleton stacked description cards={[5]} />}>
      {(supplier) => <EditSupplierForm supplier={supplier} />}
    </QueryContent>
  );
};

const EditSupplierForm: FC<{ supplier: ISupplier }> = ({ supplier }) => {
  const { mutateAsync: updateSupplier, isPending } = useUpdateSupplier();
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
      await updateSupplier({ id: supplier._id!, supplier: { name, phone, weight, cash, silver, description } });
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
        isLoading={isPending}
      />
    </Card>
  );
};

export default EditSupplierModule;
