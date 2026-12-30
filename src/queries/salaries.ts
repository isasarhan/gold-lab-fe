import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import { addSalaryPayment, getAllSalaryPayments } from "@/network/external/salary-payment";
import { IAddSalaryPayment, ISalaryReport } from "@/types/salary-payment";
import type { SalaryFilters } from "./filters";
import { useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

export const salaryReportsOptions = ({ year, month }: SalaryFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.salaries, "list", { year, month }],
    queryFn: (): Promise<ISalaryReport[]> => getAllSalaryPayments(year, month, http),
    placeholderData: keepPreviousData,
  });

export const useAddSalaryPayment = () => {
  const refresh = useRefreshAfterSave(["salaries"]);
  return useMutation({
    mutationFn: (payment: IAddSalaryPayment) => addSalaryPayment(payment),
    onSuccess: refresh,
  });
};
