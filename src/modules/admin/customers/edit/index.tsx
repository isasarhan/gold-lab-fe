"use client";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";

import { ICustomer } from "@/types/customer";
import React, { FC } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import CustomerForm from "@/components/form/CustomerForm";
import { zodResolver } from "@hookform/resolvers/zod";
import { createCustomerSchema } from "@/components/form/CustomerForm/validation";
import { updateCustomer } from "@/network/external/customers";
import { logger } from "@/lib/logging";

export interface EditCustomerModuleProps {
  customer: ICustomer;
}

const EditCustomerModule: FC<EditCustomerModuleProps> = ({ customer }) => {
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
      await updateCustomer(customer._id!, {
        email,
        phone,
        name,
        type,
        location,
      });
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
      />
    </Card>
  );
};

export default EditCustomerModule;
