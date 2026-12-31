import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import {
  addCustomer,
  getAllCustomers,
  getCustomerById,
  getCustomerTypesAnalytics,
  updateCustomer,
} from "@/network/external/customers";
import { ICustomer } from "@/types/customer";
import { IPaginatedResponse } from "@/types/pagination";
import { editFormOptions, useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

export interface CustomerFilters {
  searchTerm?: string;
  page?: string;
  pageSize?: number;
}

/** How many matches the customer picker shows at once. */
export const CUSTOMER_PICKER_SIZE = 20;

export const customerListOptions = (filters: CustomerFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.customers, "list", filters],
    queryFn: (): Promise<IPaginatedResponse<ICustomer>> => getAllCustomers(filters, http),
    placeholderData: keepPreviousData,
  });

/** The customer picker's matches; an empty search gives the first customers by name. */
export const customerPickerOptions = (search: string, http?: AxiosInstance) =>
  customerListOptions({ searchTerm: search || undefined, pageSize: CUSTOMER_PICKER_SIZE }, http);

export const customerOptions = (id: string, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.customers, "detail", id],
    queryFn: (): Promise<ICustomer> => getCustomerById(id, http),
  });

export const customerEditOptions = (id: string) =>
  editFormOptions([...queryRoots.customers, id], (): Promise<ICustomer> => getCustomerById(id));

export const customerTypesOptions = (http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.customers, "types"],
    queryFn: (): Promise<{ _id: string | null; count: number }[]> => getCustomerTypesAnalytics(http),
  });

/** The customer's name is also shown on balances, invoices and receipts. */
const useRefreshCustomers = () =>
  useRefreshAfterSave(["customers", "balances", "invoices", "receipts", "analytics"]);

export const useAddCustomer = () => {
  const refresh = useRefreshCustomers();
  return useMutation({
    mutationFn: (customer: Partial<ICustomer>) => addCustomer(customer),
    onSuccess: refresh,
  });
};

export const useUpdateCustomer = () => {
  const refresh = useRefreshCustomers();
  return useMutation({
    mutationFn: ({ id, customer }: { id: string; customer: Partial<ICustomer> }) => updateCustomer(id, customer),
    onSuccess: refresh,
  });
};
