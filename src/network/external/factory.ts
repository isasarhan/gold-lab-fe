import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { IFactorySection } from "@/types/factory";

const get = async <T>(path: string, http: AxiosInstance = axiosClient, params?: object): Promise<T> =>
  (await http.get(`/api/factory/${path}`, { params })).data;

export const getFactorySections = (http?: AxiosInstance) => get<IFactorySection[]>("sections", http);
