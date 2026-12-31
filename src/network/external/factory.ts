import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import {
  IFactoryLine, IFactorySection, IFactorySettings, IClosing, IGoldBalance, IGoldContent, IGoldMovement, ILatestClosing, ILossReport, IMelt, ISaveBroken,
  ISaveClosing, ISaveMelt, ISaveMovement, ISaveOpening, ISaveRecovery, ISaveSection,
} from "@/types/factory";
import { IPaginatedResponse } from "@/types/pagination";

const get = async <T>(path: string, http: AxiosInstance = axiosClient, params?: object): Promise<T> =>
  (await http.get(`/api/factory/${path}`, { params })).data;

export const getFactoryLines = (http?: AxiosInstance) => get<IFactoryLine[]>("lines", http);
export const getFactorySections = (http?: AxiosInstance) => get<IFactorySection[]>("sections", http);
export const getFactorySettings = (http?: AxiosInstance) => get<IFactorySettings>("settings", http);

export const getGoldBalances = (line?: string, http?: AxiosInstance) => get<IGoldBalance[]>("balances", http, { line });

export const getSectionContents = (section: string, http?: AxiosInstance) =>
  get<IGoldContent[]>("contents", http, { section });

export const getGoldMovements = (query: object, http?: AxiosInstance) =>
  get<IPaginatedResponse<IGoldMovement>>("movements", http, query);

export const addGoldMovement = async (movement: ISaveMovement): Promise<IGoldMovement> =>
  (await axiosClient.post("/api/factory/movements/add", movement)).data;

export const reverseGoldMovement = async (id: string, body: { requestId: string; note?: string }): Promise<IGoldMovement> =>
  (await axiosClient.post(`/api/factory/movements/${id}/reverse`, body)).data;

export const addOpeningBalance = async (opening: ISaveOpening): Promise<{ count: number }> =>
  (await axiosClient.post("/api/factory/opening", opening)).data;

const post = async <T>(path: string, body: object): Promise<T> => (await axiosClient.post(`/api/factory/${path}`, body)).data;
const patch = async <T>(path: string, body: object): Promise<T> => (await axiosClient.patch(`/api/factory/${path}`, body)).data;

/** What reversing any factory record needs. */
export interface ReverseBody {
  requestId: string;
  note?: string;
}

export const getMelts = (query: object, http?: AxiosInstance) => get<IPaginatedResponse<IMelt>>("melts", http, query);
export const addMelt = (melt: ISaveMelt) => post<IMelt>("melts/add", melt);
export const reverseMelt = (id: string, body: ReverseBody) => post<IMelt>(`melts/${id}/reverse`, body);

export const getClosings = (query: object, http?: AxiosInstance) => get<IPaginatedResponse<IClosing>>("closings", http, query);
export const getLatestClosings = (http?: AxiosInstance) => get<ILatestClosing[]>("closings/latest", http);
export const addClosing = (closing: ISaveClosing) => post<IClosing>("closings/add", closing);
export const reverseClosing = (id: string, body: ReverseBody) => post<IClosing>(`closings/${id}/reverse`, body);

export const addBroken = (broken: ISaveBroken) => post<{ no: number }>("movements/broken", broken);
export const addRecovery = (recovery: ISaveRecovery) => post<IGoldMovement>("recoveries/add", recovery);

export const getLossReport = (query: object, http?: AxiosInstance) => get<ILossReport>("reports/losses", http, query);

/** The switched-off sections too. */
export const getAllFactorySections = (http?: AxiosInstance) => get<IFactorySection[]>("sections", http, { all: true });
export const addFactorySection = (section: ISaveSection) => post<IFactorySection>("sections/add", section);
export const updateFactorySection = (code: string, changes: Partial<ISaveSection> & { active?: boolean }) =>
  patch<IFactorySection>(`sections/${code}`, changes);
export const updateFactorySettings = (changes: Partial<Pick<IFactorySettings, "karatRanges" | "colors" | "forms">>) =>
  patch<IFactorySettings>("settings", changes);
