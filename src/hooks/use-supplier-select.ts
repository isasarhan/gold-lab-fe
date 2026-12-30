import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { supplierListOptions } from "@/queries/suppliers";
import { ISupplier } from "@/types/supplier";

const NO_SUPPLIERS: ISupplier[] = [];

/** Suppliers for a dropdown, and what the dropdown says while it has none. */
export const useSupplierSelect = () => {
  const t = useTranslations("common.data");
  const { data, isPending, isError } = useQuery(supplierListOptions());

  return {
    options: (data ?? NO_SUPPLIERS).map((supplier) => ({ value: supplier._id!, label: supplier.name })),
    emptyText: isPending ? t("loading") : isError && !data ? t("optionsFailed") : undefined,
  };
};
