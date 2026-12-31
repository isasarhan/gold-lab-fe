import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation } from "@tanstack/react-query";
import {
  addBroken, addClosing, addGoldMovement, addMelt, addOpeningBalance, addRecovery, getClosings, getFactoryLines, getFactorySections,
  getFactorySettings, getGoldBalances, getGoldMovements, getLatestClosings, getLossReport, getMelts, getSectionContents, reverseClosing,
  reverseGoldMovement, reverseMelt,
} from "@/network/external/factory";
import { ISaveMovement, ISaveOpening } from "@/types/factory";
import { employeeListOptions } from "./employees";
import type { FactoryRecordFilters, GoldMovementFilters, LossFilters } from "./filters";
import { useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";

/** Lines, sections and settings rarely change. They aren't under `queryRoots.factory`, so saves don't reload them. */
const SETUP = { staleTime: 5 * 60_000 };
const setupKey = (name: string) => ["factory-setup", name] as const;

export const factoryLinesOptions = (http?: AxiosInstance) =>
  queryOptions({ queryKey: setupKey("lines"), queryFn: () => getFactoryLines(http), ...SETUP });

export const factorySectionsOptions = (http?: AxiosInstance) =>
  queryOptions({ queryKey: setupKey("sections"), queryFn: () => getFactorySections(http), ...SETUP });

export const factorySettingsOptions = (http?: AxiosInstance) =>
  queryOptions({ queryKey: setupKey("settings"), queryFn: () => getFactorySettings(http), ...SETUP });

/** Who holds what now; for one line, only the entries marked with it. */
export const goldBalancesOptions = (line?: string, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.factory, "balances", line ?? null],
    queryFn: () => getGoldBalances(line, http),
    placeholderData: keepPreviousData,
  });

export const sectionContentsOptions = (section: string) =>
  queryOptions({
    queryKey: [...queryRoots.factory, "contents", section],
    queryFn: () => getSectionContents(section),
  });

export const goldMovementsOptions = (filters: Partial<GoldMovementFilters> & { pageSize?: number; batchNo?: string }, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.factory, "movements", filters],
    queryFn: () => getGoldMovements(filters, http),
    placeholderData: keepPreviousData,
  });

/** The people who can receive gold in a section. */
export const sectionWorkersOptions = (section: string) =>
  employeeListOptions({ section, active: "true", pageSize: 100 });

export const useAddGoldMovement = () => {
  const refresh = useRefreshAfterSave(["factory"]);
  return useMutation({ mutationFn: (movement: ISaveMovement) => addGoldMovement(movement), onSuccess: refresh });
};

export const useReverseGoldMovement = () => {
  const refresh = useRefreshAfterSave(["factory"]);
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; requestId: string; note?: string }) => reverseGoldMovement(id, body),
    onSuccess: refresh,
  });
};

export const useAddOpeningBalance = () => {
  const refresh = useRefreshAfterSave(["factory"]);
  return useMutation({ mutationFn: (opening: ISaveOpening) => addOpeningBalance(opening), onSuccess: refresh });
};

type Reversal = { id: string; requestId: string; note?: string };

/** Everything that changes gold refreshes everything that shows it. */
const useGoldMutation = <Body, Result>(mutationFn: (body: Body) => Promise<Result>) => {
  const refresh = useRefreshAfterSave(["factory"]);
  return useMutation({ mutationFn, onSuccess: refresh });
};

export const meltsOptions = (filters: FactoryRecordFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.factory, "melts", filters],
    queryFn: () => getMelts(filters, http),
    placeholderData: keepPreviousData,
  });

export const closingsOptions = (filters: FactoryRecordFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.factory, "closings", filters],
    queryFn: () => getClosings(filters, http),
    placeholderData: keepPreviousData,
  });

/** When each holder was last counted. */
export const latestClosingsOptions = (http?: AxiosInstance) =>
  queryOptions({ queryKey: [...queryRoots.factory, "closings-latest"], queryFn: () => getLatestClosings(http) });

export const lossReportOptions = (filters: LossFilters, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.factory, "losses", filters],
    queryFn: () => getLossReport(filters, http),
    placeholderData: keepPreviousData,
  });

export const useAddMelt = () => useGoldMutation(addMelt);
export const useReverseMelt = () => useGoldMutation(({ id, ...body }: Reversal) => reverseMelt(id, body));
export const useAddClosing = () => useGoldMutation(addClosing);
export const useReverseClosing = () => useGoldMutation(({ id, ...body }: Reversal) => reverseClosing(id, body));
export const useAddBroken = () => useGoldMutation(addBroken);
export const useAddRecovery = () => useGoldMutation(addRecovery);
