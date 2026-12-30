import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import { getAllAttendences, uploadAttendenceXlsx } from "@/network/external/attendences";
import { IAttendancePoint } from "@/types/employee";
import { IPaginatedResponse } from "@/types/pagination";
import { useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

export interface AttendanceFilters {
  employee?: string;
  /** 1 to 12. */
  month?: string;
  year?: string;
}

/** The API answers with an empty list until an employee is chosen. */
export const attendanceOptions = (filters: AttendanceFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.attendances, "list", filters],
    // A whole month has to fit in one page: the chart has no paging.
    queryFn: (): Promise<IPaginatedResponse<IAttendancePoint>> =>
      getAllAttendences({ ...filters, pageSize: 100 }, http),
    // In date order for the chart; the API sorts by when the rows were added.
    select: (attendances) =>
      [...attendances.data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    placeholderData: keepPreviousData,
  });

export const useUploadAttendances = () => {
  const refresh = useRefreshAfterSave(["attendances"]);
  return useMutation({ mutationFn: (file: File) => uploadAttendenceXlsx(file), onSuccess: refresh });
};
