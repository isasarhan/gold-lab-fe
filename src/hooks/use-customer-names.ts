import { useCallback, useRef } from "react";
import { ICustomer } from "@/types/customer";

/** Remembers the names of the customers picked on a page, for its printed slips. */
export const useCustomerNames = () => {
  const names = useRef(new Map<string, string>());

  const remember = useCallback((customer: ICustomer) => {
    if (customer._id) names.current.set(customer._id, customer.name);
  }, []);
  const nameOf = useCallback((id?: string) => (id && names.current.get(id)) || "", []);

  return { nameOf, remember };
};
