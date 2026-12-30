import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import { addSupplyBulk, deleteSupply, getAllSupplies } from "@/network/external/supplies";
import { IPaginatedResponse } from "@/types/pagination";
import { ISupply } from "@/types/supply";
import type { SupplierTransactionFilters } from "./filters";
import { useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

export const supplyListOptions = (filters: SupplierTransactionFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.supplies, "list", filters],
    queryFn: (): Promise<IPaginatedResponse<ISupply>> => getAllSupplies(filters, http),
    placeholderData: keepPreviousData,
  });

/** Every supply also moves the supplier's totals. */
const useRefreshSupplies = () => useRefreshAfterSave(["supplies", "suppliers"]);

export const useAddSupplies = () => {
  const refresh = useRefreshSupplies();
  return useMutation({
    mutationFn: (items: Parameters<typeof addSupplyBulk>[0]) => addSupplyBulk(items),
    onSuccess: refresh,
  });
};

export const useDeleteSupply = () => {
  const refresh = useRefreshSupplies();
  return useMutation({ mutationFn: (id: string) => deleteSupply(id), onSuccess: refresh });
};
