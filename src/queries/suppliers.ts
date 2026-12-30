import type { AxiosInstance } from "axios";
import { queryOptions, useMutation } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-error";
import { addSupplier, getAllSuppliers, getSupplierById, updateSupplier } from "@/network/external/supplier";
import { ISupplier } from "@/types/supplier";
import { editFormOptions, useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

/** Every supplier: the API doesn't page this list, so dropdowns share it. */
export const supplierListOptions = (http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.suppliers, "list"],
    queryFn: (): Promise<ISupplier[]> => getAllSuppliers(undefined, http),
  });

export const supplierEditOptions = (id: string) =>
  editFormOptions([...queryRoots.suppliers, id], async (): Promise<ISupplier> => {
    const supplier: ISupplier | undefined = await getSupplierById(id);
    // The API answers 200 with an empty body when the supplier doesn't exist.
    if (!supplier) throw new ApiError("Supplier not found", { status: 404, messages: ["Supplier not found"] });
    return supplier;
  });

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
