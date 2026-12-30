import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import {
  findCustomerOrderTypes,
  findTotalYearPayments,
  findTotalYearRevenue,
} from "@/network/external/analytics";
import { ICustomerOrderTypePoint, ICustomerReceiptsPoint, ICustomerRevenuePoint } from "@/types/analytics";
import { queryRoots } from "./keys";

export interface AnalyticsFilters {
  year?: string;
  month?: string;
  startDate?: string;
  endDate?: string;
}

export const customerRevenueOptions = (customerId: string, year?: string, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.analytics, "revenue", customerId, { year }],
    queryFn: (): Promise<ICustomerRevenuePoint[]> => findTotalYearRevenue({ customerId, year }, http),
    placeholderData: keepPreviousData,
  });

export const customerReceiptsOptions = (customerId: string, year?: string, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.analytics, "receipts", customerId, { year }],
    queryFn: (): Promise<ICustomerReceiptsPoint[]> => findTotalYearPayments({ customerId, year }, http),
    placeholderData: keepPreviousData,
  });

export const customerOrderTypesOptions = (customerId: string, filters: AnalyticsFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.analytics, "order-types", customerId, filters],
    queryFn: (): Promise<ICustomerOrderTypePoint[]> => findCustomerOrderTypes({ customerId, ...filters }, http),
    placeholderData: keepPreviousData,
  });
