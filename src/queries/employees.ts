import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import { addEmployee, getAllEmployees, getEmployeeById, updateEmployee } from "@/network/external/employees";
import { IEmployee } from "@/types/employee";
import { IPaginatedResponse } from "@/types/pagination";
import { editFormOptions, useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

export interface EmployeeFilters {
  searchTerm?: string;
  page?: string;
  pageSize?: number;
}

export const employeeListOptions = (filters: EmployeeFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.employees, "list", filters],
    queryFn: (): Promise<IPaginatedResponse<IEmployee>> => getAllEmployees(filters, http),
    placeholderData: keepPreviousData,
  });

/** Employees for a dropdown: up to 100, the most the API returns at once. */
export const employeeSelectOptions = (http?: AxiosInstance) => employeeListOptions({ pageSize: 100 }, http);

export const employeeEditOptions = (id: string) =>
  editFormOptions([...queryRoots.employees, id], (): Promise<IEmployee> => getEmployeeById(id));

const useRefreshEmployees = () => useRefreshAfterSave(["employees", "attendances", "salaries"]);

export const useAddEmployee = () => {
  const refresh = useRefreshEmployees();
  return useMutation({
    mutationFn: (employee: Partial<IEmployee>) => addEmployee(employee),
    onSuccess: refresh,
  });
};

export const useUpdateEmployee = () => {
  const refresh = useRefreshEmployees();
  return useMutation({
    mutationFn: ({ id, employee }: { id: string; employee: Partial<IEmployee> }) => updateEmployee(id, employee),
    onSuccess: refresh,
  });
};
