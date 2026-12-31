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
import { useQuery } from "@tanstack/react-query";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import { employeeEditOptions, useUpdateEmployee } from "@/queries/employees";
import { logger } from "@/lib/logging";

export interface EditEmployeeModuleProps {
  id: string;
}

const EditEmployeeModule: FC<EditEmployeeModuleProps> = ({ id }) => {
  const query = useQuery(employeeEditOptions(id));

  return (
    <QueryContent query={query} skeleton={<FormSkeleton stacked description cards={[3]} />}>
      {(employee) => <EditEmployeeForm employee={employee} />}
    </QueryContent>
  );
};

const EditEmployeeForm: FC<{ employee: IEmployee }> = ({ employee }) => {
  const { mutateAsync: updateEmployee, isPending } = useUpdateEmployee();
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const employeeForm = useForm({
    mode: "onBlur",
    resolver: zodResolver(createEmployeeSchema()),
    defaultValues: { ...employee, sections: employee.sections ?? [], active: employee.active ?? true },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSubmit = async (data: EmployeeValues) => {
    try {
      const { name, phone, position, salary, email, sections, active } = data;
      await updateEmployee({ id: employee._id!, employee: { name, phone, position, salary, email, sections, active } });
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
        isLoading={isPending}
      />
    </Card>
  );
};

export default EditEmployeeModule;
