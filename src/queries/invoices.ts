import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-error";
import {
  addInvoice,
  deleteInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoice,
} from "@/network/external/invoices";
import { deleteOrder } from "@/network/external/orders";
import { IInvoice, IِAddInvoice } from "@/types/invoice";
import { IPaginatedResponse } from "@/types/pagination";
import { editFormOptions, useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

export interface InvoiceFilters {
  searchTerm?: string;
  customer?: string;
  startDate?: string;
  endDate?: string;
  page?: string;
}

const invoiceKeys = {
  list: (filters: InvoiceFilters) => [...queryRoots.invoices, "list", filters] as const,
  detail: (id: string) => [...queryRoots.invoices, "detail", id] as const,
};

const fetchInvoice = async (id: string, http?: AxiosInstance): Promise<IInvoice> => {
  const invoice = await getInvoiceById(id, http);
  // The API answers 200 with an empty body when the invoice doesn't exist.
  if (!invoice) throw new ApiError("Invoice not found", { status: 404, messages: ["Invoice not found"] });
  return invoice;
};

export const invoiceListOptions = (filters: InvoiceFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: invoiceKeys.list(filters),
    queryFn: (): Promise<IPaginatedResponse<IِAddInvoice>> => getAllInvoices(filters, http),
    placeholderData: keepPreviousData,
  });

export const invoiceOptions = (id: string, http?: AxiosInstance) =>
  queryOptions({ queryKey: invoiceKeys.detail(id), queryFn: () => fetchInvoice(id, http) });

export const invoiceEditOptions = (id: string) =>
  editFormOptions(invoiceKeys.detail(id), () => fetchInvoice(id));

/** Every invoice change also moves the customer's balance and the charts. */
const useRefreshInvoices = () => useRefreshAfterSave(["invoices", "balances", "analytics"]);

export const useAddInvoice = () => {
  const refresh = useRefreshInvoices();
  return useMutation({ mutationFn: addInvoice, onSuccess: refresh });
};

export const useUpdateInvoice = () => {
  const refresh = useRefreshInvoices();
  return useMutation({
    mutationFn: ({ id, invoice }: { id: string; invoice: Partial<IِAddInvoice> }) => updateInvoice(id, invoice),
    onSuccess: refresh,
  });
};

export const useDeleteInvoice = () => {
  const queryClient = useQueryClient();
  const refresh = useRefreshInvoices();
  return useMutation({
    mutationFn: (id: string) => deleteInvoice(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: invoiceKeys.detail(id) });
      refresh();
    },
  });
};

export const useDeleteInvoiceOrder = () => {
  const refresh = useRefreshInvoices();
  return useMutation({
    mutationFn: ({ orderId, invoiceId }: { orderId: string; invoiceId: string }) =>
      deleteOrder(orderId, { invoiceId }),
    onSuccess: refresh,
  });
};
