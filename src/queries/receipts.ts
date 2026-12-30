import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { addReceiptBulk, deleteReceipt, getAllReceipts, getReceiptById } from "@/network/external/receipts";
import { IPaginatedResponse } from "@/types/pagination";
import { IِAddReceipt, IِReceipt } from "@/types/receipts";
import { useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";
import { orNotFound } from "./or-not-found";

export interface ReceiptFilters {
  searchTerm?: string;
  customer?: string;
  startDate?: string;
  endDate?: string;
  page?: string;
}

const receiptKeys = {
  list: (filters: ReceiptFilters) => [...queryRoots.receipts, "list", filters] as const,
  batch: (id: string) => [...queryRoots.receipts, "batch", id] as const,
};

export interface ReceiptBatch {
  receipt: IِReceipt;
  /** Every line saved for the same customer + invoice # (includes `receipt`). */
  lines: IِReceipt[];
}

const fetchReceiptBatch = async (id: string, http?: AxiosInstance): Promise<ReceiptBatch> => {
  const receipt: IِReceipt = orNotFound(await getReceiptById(id, http), "Receipt");

  const customer = receipt.customer?._id;
  if (!customer) return { receipt, lines: [receipt] };

  const batch: IPaginatedResponse<IِReceipt> = await getAllReceipts(
    { customer, invoiceNb: receipt.invoiceNb, pageSize: 100 },
    http,
  );
  return { receipt, lines: batch.data?.length ? batch.data : [receipt] };
};

export const receiptListOptions = (filters: ReceiptFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: receiptKeys.list(filters),
    queryFn: (): Promise<IPaginatedResponse<IِReceipt>> => getAllReceipts(filters, http),
    placeholderData: keepPreviousData,
  });

export const receiptBatchOptions = (id: string, http?: AxiosInstance) =>
  queryOptions({ queryKey: receiptKeys.batch(id), queryFn: () => fetchReceiptBatch(id, http) });

/** Every receipt change also moves the customer's balance and the charts. */
const useRefreshReceipts = () => useRefreshAfterSave(["receipts", "balances", "analytics"]);

export const useAddReceipts = () => {
  const refresh = useRefreshReceipts();
  return useMutation({
    mutationFn: (receipts: IِAddReceipt[]): Promise<IِReceipt[]> => addReceiptBulk(receipts),
    onSuccess: refresh,
  });
};

export const useDeleteReceipt = () => {
  const queryClient = useQueryClient();
  const refresh = useRefreshReceipts();
  return useMutation({
    mutationFn: (id: string) => deleteReceipt(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: receiptKeys.batch(id) });
      refresh();
    },
  });
};
