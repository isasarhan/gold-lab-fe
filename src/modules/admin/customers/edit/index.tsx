"use client";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";

import { ICustomer } from "@/types/customer";
import React, { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import CustomerForm from "@/components/form/CustomerForm";
import { zodResolver } from "@hookform/resolvers/zod";
import { createCustomerSchema } from "@/components/form/CustomerForm/validation";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import { customerEditOptions, useUpdateCustomer } from "@/queries/customers";
import { logger } from "@/lib/logging";

export interface EditCustomerModuleProps {
  id: string;
}

const EditCustomerModule: FC<EditCustomerModuleProps> = ({ id }) => {
  const query = useQuery(customerEditOptions(id));

  return (
    <QueryContent query={query} skeleton={<FormSkeleton stacked description cards={[5]} />}>
      {(customer) => <EditCustomerForm customer={customer} />}
    </QueryContent>
  );
};

const EditCustomerForm: FC<{ customer: ICustomer }> = ({ customer }) => {
  const { mutateAsync: updateCustomer, isPending } = useUpdateCustomer();
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const customerForm = useForm({
    mode: "onBlur",
    resolver: zodResolver(createCustomerSchema()),
    defaultValues: {
      ...customer,
    },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSubmit = async (data: any) => {
    try {
      const { email, phone, name, type, location } = data;
      await updateCustomer({ id: customer._id!, customer: { email, phone, name, type, location } });
      toast.success("Customer info updated successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardDescription>
          Fill in the details to create a new customer
        </CardDescription>
      </CardHeader>
      <CustomerForm
        form={customerForm}
        onSubmit={handleSubmit}
        onError={handleError}
        isLoading={isPending}
      />
    </Card>
  );
};

export default EditCustomerModule;
