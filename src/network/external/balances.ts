import type { AxiosInstance } from "axios";
import { IBalance, IBalanceUpdate } from "@/types/balance";
import axiosClient from "@/lib/axios-client";

export const getAllBalances = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/balances', { params: query });
    return res.data;
}

export const getBalancesTotal = async (http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/balances/total');
    return res.data;
}

// Resolves to null when the customer has no balance yet, and throws when the request fails.
export const getBalanceByCustomer = async (customerId: string): Promise<IBalance | null> => {
    const res = await axiosClient.get(`/api/balances/customer/${customerId}`);
    return res.data || null;
}

export const getBalanceById = async (id: string) => {
    const res = await axiosClient.get(`/api/balances/${id}`);
    return res.data;
}

export const addBalance = async (balance: Partial<IBalance>) => {
    const res = await axiosClient.post('/api/balances/add', balance);
    return res.data;
}

export const updateBalance = async (id: string, balance: Partial<IBalanceUpdate>) => {
    const res = await axiosClient.put(`/api/balances/${id}`, balance);
    return res.data;
}