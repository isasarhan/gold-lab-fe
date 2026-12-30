import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { IِAddReceipt } from "@/types/receipts";

export const getAllReceipts = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/receipts', { params: query });
    return res.data;
}

export const getReceiptById = async (id: string, http: AxiosInstance = axiosClient) => {
    const res = await http.get(`/api/receipts/${id}`);
    return res.data;
}

export const addReceipt = async (receipt: Partial<IِAddReceipt>) => {
    const res = await axiosClient.post('/api/receipts/add', receipt);
    return res.data;
}

export const addReceiptBulk = async (receipts: Partial<IِAddReceipt[]>) => {
    const res = await axiosClient.post('/api/receipts/add/bulk', receipts);
    return res.data;
}

export const updateReceipt = async (id: string, receipt: Partial<IِAddReceipt>) => {
    const res = await axiosClient.put(`/api/receipts/${id}`, receipt);
    return res.data;
}

export const deleteReceipt = async (id: string) => {
    const res = await axiosClient.delete(`/api/receipts/${id}`);
    return res.data;
}
