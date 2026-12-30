"use client";
import { IEmployee } from "@/types/employee";
import React, { FC } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import EmployeeForm from "@/components/form/EmployeeForm";
import {
  createEmployeeSchema,
  EmployeeValues,
} from "@/components/form/EmployeeForm/validation";
import { updateEmployee } from "@/network/external/employees";
import { logger } from "@/lib/logging";

export interface EditEmployeeModuleProps {
  employee: IEmployee;
}

const EditEmployeeModule: FC<EditEmployeeModuleProps> = ({ employee }) => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const employeeForm = useForm({
    mode: "onBlur",
    resolver: zodResolver(createEmployeeSchema()),
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSubmit = async (data: EmployeeValues) => {
    try {
      const { name, phone, position, salary, email } = data;
      await updateEmployee(employee?._id!, {
        name,
        phone,
        position,
        salary,
        email,
      });
      toast.success("Employee updated successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardDescription>
          Fill in the details to update a new employee
        </CardDescription>
      </CardHeader>
      <EmployeeForm
        form={employeeForm}
        onSubmit={handleSubmit}
        onError={handleError}
      />
    </Card>
  );
};

export default EditEmployeeModule;
