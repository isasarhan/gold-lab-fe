import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import {
  addSalaryPayment,
  deleteSalaryPayment,
  getAllSalaryPayments,
  updateSalaryPayment,
} from "@/network/external/salary-payment";
import { IPaginatedResponse } from "@/types/pagination";
import { IAddSalaryPayment, ISalaryPayment, IUpdateSalaryPayment } from "@/types/salary-payment";
import type { SalaryFilters } from "./filters";
import { useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

export const salaryPaymentsOptions = (filters: SalaryFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.salaries, "list", filters],
    queryFn: (): Promise<IPaginatedResponse<ISalaryPayment>> => getAllSalaryPayments(filters, http),
    placeholderData: keepPreviousData,
  });

export const useAddSalaryPayment = () => {
  const refresh = useRefreshAfterSave(["salaries"]);
  return useMutation({
    mutationFn: (payment: IAddSalaryPayment) => addSalaryPayment(payment),
    onSuccess: refresh,
  });
};

export const useUpdateSalaryPayment = () => {
  const refresh = useRefreshAfterSave(["salaries"]);
  return useMutation({
    mutationFn: ({ id, payment }: { id: string; payment: IUpdateSalaryPayment }) => updateSalaryPayment(id, payment),
    onSuccess: refresh,
  });
};

export const useDeleteSalaryPayment = () => {
  const refresh = useRefreshAfterSave(["salaries"]);
  return useMutation({
    mutationFn: (id: string) => deleteSalaryPayment(id),
    onSuccess: refresh,
  });
};
