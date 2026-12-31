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
  /** A factory section code: only the people who work there. */
  section?: string;
  active?: "true" | "false";
}

/** How many matches the employee picker shows at once. */
export const EMPLOYEE_PICKER_SIZE = 20;

export const employeeListOptions = (filters: EmployeeFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.employees, "list", filters],
    queryFn: (): Promise<IPaginatedResponse<IEmployee>> => getAllEmployees(filters, http),
    placeholderData: keepPreviousData,
  });

/** The employee picker's matches; an empty search gives the newest employees. */
export const employeePickerOptions = (search: string, http?: AxiosInstance) =>
  employeeListOptions({ searchTerm: search || undefined, pageSize: EMPLOYEE_PICKER_SIZE }, http);

export const employeeOptions = (id: string, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.employees, "detail", id],
    queryFn: (): Promise<IEmployee> => getEmployeeById(id, http),
  });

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
