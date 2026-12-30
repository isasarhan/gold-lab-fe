import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import {
  getAllBalances,
  getBalanceByCustomer,
  getBalanceById,
  getBalancesTotal,
  updateBalance,
} from "@/network/external/balances";
import { IBalance, IBalanceTotals, IBalanceUpdate } from "@/types/balance";
import { IPaginatedResponse } from "@/types/pagination";
import { editFormOptions, useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

export interface BalanceFilters {
  searchTerm?: string;
  sort?: string;
  page?: string;
}

export const balanceListOptions = (filters: BalanceFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.balances, "list", filters],
    queryFn: (): Promise<IPaginatedResponse<IBalance>> => getAllBalances(filters, http),
    placeholderData: keepPreviousData,
  });

export const balanceTotalsOptions = (http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.balances, "totals"],
    queryFn: (): Promise<IBalanceTotals> => getBalancesTotal(http),
  });

export const balanceEditOptions = (id: string) =>
  editFormOptions([...queryRoots.balances, id], (): Promise<IBalance> => getBalanceById(id));

/** For printed slips: never reused from the cache, and not changed while the slip is on screen. */
export const slipBalanceOptions = (customerId: string) =>
  queryOptions({
    queryKey: [...queryRoots.balances, "slip", customerId],
    queryFn: () => getBalanceByCustomer(customerId),
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

export const useUpdateBalance = () => {
  const refresh = useRefreshAfterSave(["balances"]);
  return useMutation({
    mutationFn: ({ id, balance }: { id: string; balance: IBalanceUpdate }) => updateBalance(id, balance),
    onSuccess: refresh,
  });
};
