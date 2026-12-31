"use client";
import React, { FC } from "react";

import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import EmployeeForm from "@/components/form/EmployeeForm";
import {
  createEmployeeSchema,
  EmployeeValues,
} from "@/components/form/EmployeeForm/validation";
import { useAddEmployee } from "@/queries/employees";
import { logger } from "@/lib/logging";

export interface AddEmployeeModuleProps {}
const AddEmployeeModule: FC<AddEmployeeModuleProps> = () => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const { mutateAsync: addEmployee, isPending } = useAddEmployee();
  const employeeForm = useForm({
    mode: "onBlur",
    resolver: zodResolver(createEmployeeSchema()),
    defaultValues: { sections: [], active: true },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSubmit = async (data: EmployeeValues) => {
    try {
      await addEmployee(data);
      toast.success("employee added successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardDescription>
          Fill in the details to create a new employee
        </CardDescription>
      </CardHeader>
      <EmployeeForm
        form={employeeForm}
        onSubmit={handleSubmit}
        onError={handleError}
        isLoading={isPending}
      />
    </Card>
  );
};

export default AddEmployeeModule;
