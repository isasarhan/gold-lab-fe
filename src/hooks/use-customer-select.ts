import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { customerSelectOptions } from "@/queries/customers";
import { ICustomer } from "@/types/customer";

const NO_CUSTOMERS: ICustomer[] = [];

/** Customers for a dropdown, and what the dropdown says while it has none. */
export const useCustomerSelect = () => {
  const t = useTranslations("common.data");
  const { data, isPending, isError } = useQuery(customerSelectOptions());

  return {
    customers: data?.data ?? NO_CUSTOMERS,
    emptyText: isPending ? t("loading") : isError && !data ? t("optionsFailed") : undefined,
  };
};
