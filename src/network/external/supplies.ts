import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { ISupply } from "@/types/supply";

export const getAllSupplies = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/supplies', { params: query });
    return res.data;
}

export const getSupplyById = async (id: string, http: AxiosInstance = axiosClient) => {
    const res = await http.get(`/api/supplies/${id}`);
    return res.data;
}

export const addSupply = async (supply: Partial<ISupply>) => {
    const res = await axiosClient.post(`/api/supplies/add`, supply);
    return res.data;
}
export const addSupplyBulk = async (supplies: Partial<Omit<ISupply, '_id'>>[]) => {
    const res = await axiosClient.post(`/api/supplies/add/bulk`, supplies);
    return res.data;
}

export const updateSupply = async (id: string, Supply: Partial<ISupply>) => {
    const res = await axiosClient.put(`/api/supplies/${id}`, Supply);
    return res.data;
}

export const deleteSupply = async (id: string) => {
    const res = await axiosClient.delete(`/api/supplies/${id}`);
    return res.data;
}