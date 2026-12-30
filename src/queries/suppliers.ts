import type { AxiosInstance } from "axios";
import { queryOptions, useMutation } from "@tanstack/react-query";
import { addSupplier, getAllSuppliers, getSupplierById, updateSupplier } from "@/network/external/supplier";
import { ISupplier } from "@/types/supplier";
import { editFormOptions, useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";
import { orNotFound } from "./or-not-found";

/** Every supplier: the API doesn't page this list, so dropdowns share it. */
export const supplierListOptions = (http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.suppliers, "list"],
    queryFn: (): Promise<ISupplier[]> => getAllSuppliers(undefined, http),
  });

export const supplierEditOptions = (id: string) =>
  editFormOptions([...queryRoots.suppliers, id], async (): Promise<ISupplier> =>
    orNotFound(await getSupplierById(id), "Supplier"),
  );

/** The supplier's name is also shown on supplies and payments. */
const useRefreshSuppliers = () => useRefreshAfterSave(["suppliers", "supplies", "supplyPayments"]);

export const useAddSupplier = () => {
  const refresh = useRefreshSuppliers();
  return useMutation({
    mutationFn: (supplier: Partial<ISupplier>) => addSupplier(supplier),
    onSuccess: refresh,
  });
};

export const useUpdateSupplier = () => {
  const refresh = useRefreshSuppliers();
  return useMutation({
    mutationFn: ({ id, supplier }: { id: string; supplier: Partial<ISupplier> }) => updateSupplier(id, supplier),
    onSuccess: refresh,
  });
};
