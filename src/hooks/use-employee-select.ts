import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { employeeSelectOptions } from "@/queries/employees";
import { IEmployee } from "@/types/employee";

const NO_EMPLOYEES: IEmployee[] = [];

/** Employees for a dropdown, and what the dropdown says while it has none. */
export const useEmployeeSelect = () => {
  const t = useTranslations("common.data");
  const { data, isPending, isError } = useQuery(employeeSelectOptions());

  return {
    options: (data?.data ?? NO_EMPLOYEES).map((employee) => ({ value: employee._id!, label: employee.name })),
    emptyText: isPending ? t("loading") : isError && !data ? t("optionsFailed") : undefined,
  };
};
