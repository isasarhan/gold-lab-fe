import type { AxiosInstance } from "axios";
import { queryOptions } from "@tanstack/react-query";
import { getAllCustomers } from "@/network/external/customers";
import { ICustomer } from "@/types/customer";
import { IPaginatedResponse } from "@/types/pagination";
import { queryRoots } from "./keys";

/** Customers for a dropdown; read them with `useCustomerSelect`. */
export const customerSelectOptions = (http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.customers, "select"],
    queryFn: (): Promise<IPaginatedResponse<ICustomer>> => getAllCustomers({ pageSize: 100 }, http),
  });
