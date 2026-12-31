import type { AxiosInstance } from "axios";
import { queryOptions } from "@tanstack/react-query";
import { getFactorySections } from "@/network/external/factory";

/** The factory's setup rarely changes. */
const SETUP = { staleTime: 5 * 60_000 };
const setupKey = (name: string) => ["factory-setup", name] as const;

export const factorySectionsOptions = (http?: AxiosInstance) =>
  queryOptions({ queryKey: setupKey("sections"), queryFn: () => getFactorySections(http), ...SETUP });
