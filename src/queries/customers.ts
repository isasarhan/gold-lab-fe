"use client";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { getAllCustomersClient } from "@/network/external/customers";
import { ICustomer } from "@/types/customer";
import { IPaginatedResponse } from "@/types/pagination";
import { queryRoots } from "./keys";

const customerSelectOptions = queryOptions({
  queryKey: [...queryRoots.customers, "select"],
  queryFn: (): Promise<IPaginatedResponse<ICustomer>> => getAllCustomersClient({ pageSize: 100 }),
});

const NO_CUSTOMERS: ICustomer[] = [];

/** Customers for a dropdown, and what the dropdown says while it has none. */
export const useCustomerSelect = () => {
  const t = useTranslations("common.data");
  const { data, isPending, isError } = useQuery(customerSelectOptions);

  return {
    customers: data?.data ?? NO_CUSTOMERS,
    emptyText: isPending ? t("loading") : isError && !data ? t("optionsFailed") : undefined,
  };
};
