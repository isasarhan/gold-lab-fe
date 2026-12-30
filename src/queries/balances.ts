import { queryOptions } from "@tanstack/react-query";
import { getBalanceByCustomerClient } from "@/network/external/balances";
import { queryRoots } from "./keys";

/** For printed slips: never reused from the cache, and not changed while the slip is on screen. */
export const slipBalanceOptions = (customerId: string) =>
  queryOptions({
    queryKey: [...queryRoots.balances, "slip", customerId],
    queryFn: () => getBalanceByCustomerClient(customerId),
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
