import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import {
  addDailyWorkflow,
  getDailyWorkflowByDate,
  getDailyWorkflowById,
  updateDailyWorkflow,
} from "@/network/external/daily-workflow";
import { IDailyWorkflow } from "@/types/daily-workflow";
import { editFormOptions, useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";
import { orNotFound } from "./or-not-found";

/** The day's report, or null when there is none. `date` is an ISO date. */
export const dailyReportOptions = (date: string, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.dailyReports, "date", date],
    queryFn: async (): Promise<IDailyWorkflow | null> => (await getDailyWorkflowByDate(date, http)) || null,
    placeholderData: keepPreviousData,
  });

export const dailyReportEditOptions = (id: string) =>
  editFormOptions(
    [...queryRoots.dailyReports, id],
    async (): Promise<IDailyWorkflow> => orNotFound(await getDailyWorkflowById(id), "Report"),
  );

const useRefreshDailyReports = () => useRefreshAfterSave(["dailyReports"]);

export const useAddDailyReport = () => {
  const refresh = useRefreshDailyReports();
  return useMutation({
    mutationFn: (report: Partial<IDailyWorkflow>) => addDailyWorkflow(report),
    onSuccess: refresh,
  });
};

export const useUpdateDailyReport = () => {
  const refresh = useRefreshDailyReports();
  return useMutation({
    mutationFn: ({ id, report }: { id: string; report: Partial<IDailyWorkflow> }) => updateDailyWorkflow(id, report),
    onSuccess: refresh,
  });
};
