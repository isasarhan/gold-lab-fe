import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import { addSupplyPaymentBulk, deleteSupplyPayment, getAllSupplyPayments } from "@/network/external/supply-payments";
import { IPaginatedResponse } from "@/types/pagination";
import { ISupplyPayment } from "@/types/supply-payments";
import type { SupplierTransactionFilters } from "./filters";
import { useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

export const supplyPaymentListOptions = (filters: SupplierTransactionFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.supplyPayments, "list", filters],
    queryFn: (): Promise<IPaginatedResponse<ISupplyPayment>> => getAllSupplyPayments(filters, http),
    placeholderData: keepPreviousData,
  });

/** Every payment also moves the supplier's totals. */
const useRefreshSupplyPayments = () => useRefreshAfterSave(["supplyPayments", "suppliers"]);

export const useAddSupplyPayments = () => {
  const refresh = useRefreshSupplyPayments();
  return useMutation({
    mutationFn: (items: Parameters<typeof addSupplyPaymentBulk>[0]) => addSupplyPaymentBulk(items),
    onSuccess: refresh,
  });
};

export const useDeleteSupplyPayment = () => {
  const refresh = useRefreshSupplyPayments();
  return useMutation({ mutationFn: (id: string) => deleteSupplyPayment(id), onSuccess: refresh });
};
